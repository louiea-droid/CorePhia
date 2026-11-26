import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { Helmet } from "react-helmet-async"
import { Link, useSearchParams } from "react-router-dom"
import { SUPPORT_PHONE } from "../lib/siteContact"
import { trackEvent } from "../lib/track"
import { PLANS_SHOWN } from "../data/pricingTiers"
import { ArrowRightIcon, ChevronRightIcon, CloseIcon } from "./icons"
import { EXACT, PLANS, SCREENS, enrollUrlFor, goalLabel, sectionFor } from "./intakeScreens"
import { goalWeightFor } from "./goalMath"
import { SET_VALUE_EVENT } from "./Select"
import { cleanSource } from "../lib/intakeSource"
import { offerEnrollUrl, offerIsLive } from "../data/blackFriday"

const MULTI_FIELDS = new Set(["conditions", "familyHistory"])
const NONE = "None of the above"

// A snapshot of what's currently answered, for showIf, the live readouts and
// the review screen. Disabled (branch-skipped) fieldsets are already absent
// from FormData, so their answers never show up here either.
function readAnswers(form) {
  const data = new FormData(form)
  const answers = {}
  for (const key of new Set(data.keys())) {
    answers[key] = MULTI_FIELDS.has(key) ? data.getAll(key).map(String) : String(data.get(key))
  }
  return answers
}

// A fieldset is barred from constraint validation, so its own checkValidity()
// and reportValidity() always return true. Find the first invalid control
// inside it instead. A textarea can't take a pattern, so spaces alone would
// pass `required` and then be stored as "" (read as "none" for medications,
// allergies...); mark that invalid here.
const firstInvalid = (fieldset) =>
  [...fieldset.elements].find((element) => {
    if (element.tagName === "TEXTAREA") {
      element.setCustomValidity(element.required && !element.value.trim() ? "Please fill in this field." : "")
    }
    return element.willValidate && !element.checkValidity()
  })

// Whether the patient has answered anything on a screen yet: a card or box
// ticked, or something typed (typedOnly: typed only). Read-only fields (the
// pre-filled signature date) and buttons don't count.
const hasAnswer = (fieldset, { typedOnly = false } = {}) =>
  [...fieldset.elements].some((element) =>
    element.type === "radio" || element.type === "checkbox"
      ? !typedOnly && element.checked
      : element.type !== "button" && !element.readOnly && Boolean(element.value?.trim()),
  )

const screenState = (fieldset) => ({ any: hasAnswer(fieldset), typed: hasAnswer(fieldset, { typedOnly: true }) })

// After this long on "Sending…", say the connection may have dropped.
const SLOW_SEND_MS = 20000

// How long the thank-you shows before the sign-up page opens.
const THANKS_MS = 4500

// The form ignores pointer input this soon after a screen appears (see goTo).
const EARLY_TAP_MS = 400

const visibleScreens = (answers) => SCREENS.filter((screen) => !screen.showIf || screen.showIf(answers))

// "None of the above" and a real answer can't both be ticked.
function enforceNoneExclusive(input) {
  if (input.type !== "checkbox" || !input.checked) return
  for (const box of input.form.querySelectorAll(`input[type="checkbox"][name="${input.name}"]`)) {
    if (box !== input && (input.value === NONE || box.value === NONE)) box.checked = false
  }
}

// Points the patient at a missing answer. The custom Select and DatePicker
// keep their real input sr-only and aria-hidden, so the browser's own report
// would focus something a screen reader can't describe. Focus their visible
// trigger and name the field in an alert instead.
// How a screen enters (index.css). Back always slides from the left. Forward:
// an encouragement screen plays its own entrance (screen.entrance), the screen
// after one comes in with a focus-pull, and every other one slides from the right.
const ENTRANCE_BY_ID = Object.fromEntries(SCREENS.map((screen) => [screen.id, screen.entrance]))
function entranceFor(screen, direction, fromId) {
  if (direction === "back") return "animate-view-back"
  if (screen.entrance) return screen.entrance
  return ENTRANCE_BY_ID[fromId] ? "animate-after-moment" : "animate-view-forward"
}

function reportInvalid(invalid, showError) {
  if (invalid.getAttribute("aria-hidden") !== "true") {
    invalid.reportValidity()
    return
  }
  // DatePicker's text box, else Select's button.
  const visible = invalid.parentElement.querySelector('input:not([aria-hidden="true"]), button')
  visible?.focus()
  const label = invalid.closest("label")?.querySelector("span")?.textContent.replace("*", "").trim()
  // Typed, but not a whole real date (02/30/1990, 02/15/19).
  const halfTyped = visible?.tagName === "INPUT" && visible.value
  showError(
    invalid.validity.valueMissing
      ? halfTyped
        ? `Enter ${(label || "the date").toLowerCase()} as mm/dd/yyyy.`
        : `${label || "This field"} is required.`
      : `Pick another date for ${(label || "this field").toLowerCase()}.`,
  )
}

const fieldNames = (form) => new Set([...form.elements].map((element) => element.name).filter(Boolean))

// Copies the named answers from one form to another: the intake into the edit
// dialog when it opens, and back out on Save. Select and DatePicker hold their
// value in React state (their hidden input is aria-hidden), so they're set
// through SET_VALUE_EVENT rather than a .value write React would overwrite.
function copyAnswers(from, to, names) {
  for (const name of names) {
    const source = [...from.elements].filter((element) => element.name === name)
    const target = [...to.elements].filter((element) => element.name === name)
    if (target[0]?.type === "radio" || target[0]?.type === "checkbox") {
      const picked = new Set(source.filter((element) => element.checked).map((element) => element.value))
      for (const element of target) element.checked = picked.has(element.value)
      continue
    }
    const value = source[0]?.value ?? ""
    for (const element of target) {
      if (element.getAttribute("aria-hidden") === "true") {
        element.dispatchEvent(new CustomEvent(SET_VALUE_EVENT, { detail: value }))
      } else {
        element.value = value
      }
    }
  }
}

// The review's per-answer Edit (Louie, 2026-10-01): the question(s) behind
// one answer in a dialog over the review, instead of sending the patient back
// through the flow. It renders the same screens in its own <form>, prefilled
// from the intake; Save validates and copies the answers back, Cancel just
// drops the copy, so it's a true undo. Native <dialog> traps focus, closes on
// Escape and sits in the top layer above everything.
function EditDialog({ screenIds, intakeForm, intakeAnswers, selectedPlan, today, onSave, onClose }) {
  const dialogRef = useRef(null)
  const formRef = useRef(null)
  const [answers, setAnswers] = useState(intakeAnswers)
  const [error, setError] = useState("")

  // Open prefilled, before first paint. Page scroll is locked underneath.
  useLayoutEffect(() => {
    copyAnswers(intakeForm, formRef.current, fieldNames(formRef.current))
    dialogRef.current.showModal()
    const root = document.documentElement
    root.style.overflow = "hidden"
    return () => {
      root.style.overflow = ""
    }
  }, [intakeForm])

  // The dialog's answers over the intake's, so a screen that reads an earlier
  // answer (the BMI readout reads current weight) still sees it. Its own
  // fields are cleared first, so unticking every box really reads as none.
  const handleChange = (event) => {
    enforceNoneExclusive(event.target)
    setError("")
    const merged = { ...intakeAnswers }
    for (const name of fieldNames(formRef.current)) delete merged[name]
    setAnswers({ ...merged, ...readAnswers(formRef.current) })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const invalid = firstInvalid(formRef.current)
    if (invalid) {
      reportInvalid(invalid, setError)
      return
    }
    // Synchronously, so the intake's Select/DatePicker state has landed in
    // the DOM before onSave reads the answers back out of it. onSave runs it
    // twice: a follow-up box the intake only renders once it sees the new
    // answer (Surgeries "Yes" shows "Which surgeries?") gets its text on the
    // second pass.
    const names = fieldNames(formRef.current)
    onSave(() => flushSync(() => copyAnswers(formRef.current, intakeForm, names)))
  }

  const screens = screenIds
    .map((id) => SCREENS.find((screen) => screen.id === id))
    .filter((screen) => !screen.showIf || screen.showIf(answers))

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="edit-dialog-title"
      // Escape. A Select or DatePicker that is open closes itself first.
      onCancel={(event) => {
        event.preventDefault()
        if (!dialogRef.current.querySelector('[aria-expanded="true"]')) onClose()
      }}
      // The dialog has no padding, so only a press on the backdrop lands on it.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="animate-sheet-in mx-0 mt-auto mb-0 max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-paper-50 p-0 text-ink-950 shadow-2xl shadow-ink-950/30 backdrop:bg-ink-950/45 backdrop:backdrop-blur-[2px] sm:m-auto sm:max-w-lg sm:rounded-3xl"
    >
      <form ref={formRef} noValidate onSubmit={handleSubmit} onChange={handleChange} className="flex max-h-[92dvh] flex-col">
        <div className="flex items-center justify-between gap-4 px-6 pt-5">
          <p className="text-sm font-medium text-ink-950/60">Edit your answer</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close without saving"
            className="-mr-2 cursor-pointer rounded-full p-2 text-ink-950/60 transition-colors duration-200 ease-out-smooth hover:bg-paper-100 hover:text-ink-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>

        <div className="space-y-10 overflow-y-auto overscroll-contain px-6 pt-3 pb-8">
          {screens.map((screen, index) => (
            <div key={screen.id}>
              <h2
                id={index === 0 ? "edit-dialog-title" : undefined}
                className={`font-serif leading-tight text-balance text-ink-950 ${
                  index === 0 ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
                }`}
              >
                {screen.question}
              </h2>
              {screen.hint && <p className="mt-2 text-sm text-ink-950/70">{screen.hint}</p>}
              <div className="mt-6 space-y-5">{screen.render({ answers, selectedPlan, today })}</div>
            </div>
          ))}
          {error && (
            <p role="alert" className="text-sm font-medium text-brand-dark">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-ink-950/10 bg-paper-50 px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full px-5 py-3 text-sm font-semibold text-ink-950/70 transition-colors duration-200 ease-out-smooth hover:bg-paper-100 hover:text-ink-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full bg-ink-950 px-7 text-sm font-semibold text-paper-50 shadow-lg shadow-ink-950/20 transition-colors duration-200 ease-out-smooth hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50"
          >
            Save changes
          </button>
        </div>
      </form>
    </dialog>
  )
}

// Grouped to mirror the sections of a standard EMR intake (demographics,
// vitals, history, social history, visit, consent) so it
// can be mapped onto the EMR's own intake record with minimal translation.
// firestore.rules accepts only these top-level keys, so new fields go inside
// an existing group. The has* gate answers are deliberately not read: an
// empty detail string means "none".
// source is the cleaned ?src= ad tag (lib/intakeSource.js), "" when none.
function buildIntakeRecord(form, source) {
  const data = new FormData(form)
  const text = (name) => (data.get(name) ?? "").toString().trim()
  const many = (name) => data.getAll(name).map((entry) => entry.toString())
  const checked = (name) => data.get(name) === "on"
  // A range answer, or "" when the patient chose to type the exact number.
  const range = (name) => (text(name) === EXACT ? "" : text(name))

  return {
    submittedAt: new Date().toISOString(),
    demographics: {
      firstName: text("firstName"),
      lastName: text("lastName"),
      dateOfBirth: text("dob"),
      sexAssignedAtBirth: text("sexAssigned"),
      phone: text("phone"),
      email: text("email"),
      address: {
        line1: text("address"),
        city: text("city"),
        state: text("state"),
        postalCode: text("zip"),
      },
    },
    vitals: {
      heightFeet: text("heightFeet"),
      heightInches: text("heightInches"),
      currentWeightLb: text("currentWeight"),
      // Typed for "I have a goal weight in mind", else worked out from the
      // percentage (goalMath.js); the goal is saved as its label.
      goalWeightLb:
        text("weightLossGoal") === EXACT
          ? text("goalWeight")
          : String(goalWeightFor(text("currentWeight"), text("weightLossGoal"), "") ?? ""),
      weightLossGoalRange: range("weightLossGoal") && goalLabel(range("weightLossGoal")),
      highestAdultWeightLb: text("highestWeight"),
    },
    medicalHistory: {
      conditions: many("conditions"),
      medications: text("medications"),
      allergies: text("allergies"),
      surgeries: text("surgeries"),
      priorWeightLossTreatment: text("priorWeightLossTreatment"),
      medicationInterest: text("medicationInterest"),
    },
    familyHistory: {
      conditions: many("familyHistory"),
      notes: text("familyHistoryNotes"),
    },
    socialHistory: {
      tobacco: text("tobacco"),
      alcohol: text("alcohol"),
      exerciseFrequency: text("exerciseFrequency"),
    },
    nutrition: {
      waterIntake: text("waterIntake"),
      estimatedDailyCalories: text("dailyCalories"),
      estimatedDailyCaloriesRange: range("dailyCaloriesRange"),
      mealsPerDay: text("mealsPerDay"),
      dietNotes: text("dietNotes"),
    },
    visit: {
      membershipPlan: text("plan"),
      reason: text("appointmentType"),
      preferredDate: text("preferredDate"),
      preferredTime: text("preferredTime"),
      notes: text("notes"),
      // Only when there is a tag: rules deployed before 2026-11-20 refuse a
      // `source` key at all, so an untagged form sends with old and new rules.
      ...(source ? { source } : {}),
    },
    consent: {
      telehealth: checked("consentTelehealth"),
      hipaaAcknowledged: checked("consentHipaa"),
      signature: text("signature"),
      signedOn: text("signatureDate"),
    },
  }
}

// Imported on submit rather than at module scope so the Firebase SDK stays out
// of the main bundle — the same reason App.jsx lazy-loads the admin and account
// routes. Someone reading the intake page downloads nothing extra until they
// actually send it.
async function submitIntakeRecord(record) {
  const { sendIntakeRecord } = await import("../lib/intakeSubmission")
  return sendIntakeRecord(record)
}

// Just the logo, as on the Hims intake: no nav, nothing to
// click. Deliberately not a link, since the intake has no way back into the site.
function TopBar() {
  return (
    <header className="mx-auto max-w-xl px-4 pt-5 sm:px-6 sm:pt-8">
      <img src="/cp-health-header.webp" width="336" height="112" alt="CorePhia Health" className="h-16 w-auto sm:h-20" />
    </header>
  )
}

// Intro splash over the first question, modelled on Hims's intro step: a
// full-bleed moody photo under grain, the logo, one line, then a second line
// that surfaces word by word. Slow on purpose (Louie: "slow and aesthetic").
// Only opacity and blur animate, never position (no "shake"). It moves on by
// itself; a tap or key skips it, and it stays clickable while fading so a
// second tap can't answer the first question behind it. Shown once per visit:
// going back between screens never remounts the intake.
// TODO: Unsplash placeholder photo (feet on stairs); swap for the client's own.
const SPLASH_LINE = "It’s time for weight loss that fits your life."
const SPLASH_WORDS = "Let’s get started with a few questions about you.".split(" ")
const WORDS_START_MS = 1300
const WORD_STAGGER_MS = 140
const SPLASH_MS = WORDS_START_MS + SPLASH_WORDS.length * WORD_STAGGER_MS + 1900
const SPLASH_FADE_MS = 800

// A reload doesn't replay the splash (Louie). The flag lives in this tab's
// sessionStorage while the intake is open and is cleared when the patient
// navigates away, so a later "Get started" still gets the intro. A reload
// never runs that cleanup, so the flag survives it. Storage can throw
// (private mode, blocked storage): then the splash just shows as usual.
const SPLASH_SEEN_KEY = "corephia:intake-splash-seen"
const splashSeen = () => {
  try {
    return sessionStorage.getItem(SPLASH_SEEN_KEY) === "1"
  } catch {
    return false
  }
}
const markSplashSeen = (seen) => {
  try {
    if (seen) sessionStorage.setItem(SPLASH_SEEN_KEY, "1")
    else sessionStorage.removeItem(SPLASH_SEEN_KEY)
  } catch {
    // Storage unavailable: nothing to remember.
  }
}
// A reload keeps the answers (Louie, 2026-11-18). Same lifetime as the splash
// flag: this tab's sessionStorage, erased when the form is sent or the patient
// leaves it (unmount), and by the browser when the tab closes. Never
// localStorage: these are health answers, and they must not outlive the visit.
const DRAFT_KEY = "corephia:intake-draft"
const readDraft = () => {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY))
    return draft?.answers && typeof draft.answers === "object" ? draft : null
  } catch {
    return null
  }
}
const writeDraft = (draft) => {
  try {
    if (draft) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
    else sessionStorage.removeItem(DRAFT_KEY)
  } catch {
    // Storage unavailable: a reload loses the answers, as before.
  }
}

// Puts saved answers back into the form. Only names that were answered are
// touched, so defaults (the ?plan= preselect, the signature date) stay.
function restoreAnswers(form, answers) {
  for (const element of form.elements) {
    const saved = answers[element.name]
    if (!element.name || saved === undefined || element.readOnly) continue
    if (element.type === "radio" || element.type === "checkbox") {
      element.checked = Array.isArray(saved) ? saved.includes(element.value) : saved === element.value
    } else if (element.getAttribute("aria-hidden") === "true") {
      element.dispatchEvent(new CustomEvent(SET_VALUE_EVENT, { detail: saved }))
    } else {
      element.value = saved
    }
  }
}

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

function Splash({ onDone }) {
  const [leaving, setLeaving] = useState(false)
  const [photoReady, setPhotoReady] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const hold = setTimeout(() => setLeaving(true), reduce ? 1800 : SPLASH_MS)
    const skip = () => setLeaving(true)
    window.addEventListener("keydown", skip)
    return () => {
      clearTimeout(hold)
      window.removeEventListener("keydown", skip)
    }
  }, [])

  useEffect(() => {
    if (!leaving) return
    const done = setTimeout(() => onDone(true), SPLASH_FADE_MS)
    return () => clearTimeout(done)
  }, [leaving, onDone])

  return (
    <div
      aria-hidden="true"
      onClick={() => setLeaving(true)}
      style={{ transitionDuration: `${SPLASH_FADE_MS}ms` }}
      className={`fixed inset-0 z-50 overflow-hidden bg-ink-950 transition-opacity ease-out-smooth ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* The photo fades up once loaded, so a slow connection sees plain navy
          rather than the image painting in strips. */}
      <img
        src="/intake-splash.webp"
        srcSet="/intake-splash-800.webp 800w, /intake-splash.webp 1600w"
        sizes="100vw"
        alt=""
        onLoad={() => setPhotoReady(true)}
        className={`absolute inset-0 size-full object-cover transition-opacity duration-1500 ease-out-smooth ${
          photoReady ? "opacity-100" : "opacity-0"
        }`}
      />
      {/* Navy wash keeps it on brand and the white text readable over any
          part of the photo; heavier at the bottom-left where the text sits. */}
      <div className="absolute inset-0 bg-linear-to-tr from-ink-950/90 via-ink-950/65 to-ink-900/45" />
      <div className="absolute inset-0 opacity-[0.12] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />

      <div className="relative mx-auto flex h-full max-w-2xl flex-col px-6 pt-16 pb-24 sm:pt-24">
        <img
          src="/cp-health-header.webp"
          width="336"
          height="112"
          alt=""
          className="animate-splash-in h-16 w-auto self-center brightness-0 invert sm:h-20 sm:self-start"
        />
        <div className="my-auto">
          <p
            className="animate-splash-in text-2xl leading-snug font-medium text-pretty text-paper-50 sm:text-3xl"
            style={{ animationDelay: "350ms" }}
          >
            {SPLASH_LINE}
          </p>
          <p className="mt-4 text-2xl leading-snug font-medium text-pretty text-paper-50 sm:text-3xl">
            {SPLASH_WORDS.map((word, index) => (
              <span
                key={index}
                className="animate-splash-in"
                style={{ animationDelay: `${WORDS_START_MS + index * WORD_STAGGER_MS}ms` }}
              >
                {word}{" "}
              </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  )
}

export default function PatientIntakeForm() {
  const formRef = useRef(null)
  const advanceTimer = useRef(null)
  const pendingReport = useRef(false)
  const hasNavigated = useRef(false)
  const settleTimer = useRef(null)
  const pressedInput = useRef(null)
  // Answers saved before a reload, read once.
  const [draft] = useState(readDraft)
  const [answers, setAnswers] = useState(() => draft?.answers ?? {})
  // Back to the screen the patient was on, if it's still one they'd see.
  const [currentId, setCurrentId] = useState(() =>
    draft && visibleScreens(draft.answers).some((screen) => screen.id === draft.currentId)
      ? draft.currentId
      : SCREENS[0].id,
  )
  const [direction, setDirection] = useState("forward")
  // The screen the patient just left, so the one after an encouragement
  // screen can enter with its own transition (animate-after-moment).
  const [fromId, setFromId] = useState(null)
  // Black Friday, read once when the form opens (as the plan step does).
  const [offerLive] = useState(offerIsLive)
  const [dirty, setDirty] = useState(Boolean(draft))
  const [fieldError, setFieldError] = useState("")
  // The review answer being edited: { screenIds, opener }, or null.
  const [editing, setEditing] = useState(null)
  const [settling, setSettling] = useState(false)
  const [answered, setAnswered] = useState({ any: false, typed: false })
  const [keyboardPick, setKeyboardPick] = useState(false)
  const [status, setStatus] = useState("idle")
  // Offline, Firestore holds the write until the connection is back and the
  // send never fails, so "Sending…" would sit there with no word of why.
  const [slowSend, setSlowSend] = useState(false)
  // The chosen plan's Elation sign-up, where the patient goes once the form
  // is saved.
  const [enrollUrl, setEnrollUrl] = useState("")
  const [splashDone, setSplashDone] = useState(splashSeen)
  useEffect(() => {
    markSplashSeen(true)
    return () => markSplashSeen(false)
  }, [])
  // The one thing counted in the intake: that it was opened (see lib/track.js).
  // The ref keeps it to one count when StrictMode re-runs mount effects.
  const countedOpen = useRef(false)
  useEffect(() => {
    if (countedOpen.current) return
    countedOpen.current = true
    trackEvent("pageview", "/intake")
  }, [])
  const [searchParams] = useSearchParams()
  // The patient's local date (en-CA formats as YYYY-MM-DD). toISOString() is
  // UTC, which after 8pm in Tampa is already tomorrow: the signature would be
  // dated wrong and today couldn't be picked as a visit date.
  const today = new Date().toLocaleDateString("en-CA")
  const requestedPlan = searchParams.get("plan")
  const selectedPlan = PLANS_SHOWN && PLANS.includes(requestedPlan) ? requestedPlan : ""

  const visible = visibleScreens(answers)
  const position = visible.findIndex((screen) => screen.id === currentId)
  const current = visible[position]
  const isLast = position === visible.length - 1
  // The progress bar's sections, in order: how many of each section's screens
  // there are and how many are reached (the current one counts).
  const sections = []
  visible.forEach((screen, index) => {
    const name = sectionFor(screen.id)
    if (sections.at(-1)?.name !== name) sections.push({ name, total: 0, done: 0 })
    sections.at(-1).total += 1
    if (index <= position) sections.at(-1).done += 1
  })
  const currentSection = sectionFor(current.id)
  const sectionIndex = sections.findIndex((section) => section.name === currentSection)  // Continue appears only once the screen has an answer (Louie's rule, on
  // every question). A screen can set a stricter ready rule instead.
  // A single-choice screen moves on by itself when tapped, so it never shows
  // Continue, except after a keyboard pick (arrow keys choose without moving
  // on) or once the patient has typed the exact number they chose to enter.
  const pickedExact = current.autoAdvance && answers[current.autoAdvance] === EXACT
  const canContinue = current.ready
    ? current.ready(answers)
    : current.autoAdvance
      ? (pickedExact ? answered.typed : keyboardPick)
      : answered.any

  // After a reload: the first render already used the saved answers, so every
  // follow-up field they reveal exists; now fill the fields themselves. Select
  // and DatePicker take theirs through an event and re-render, so the screen's
  // Continue state is read a tick later.
  useEffect(() => {
    if (!draft) return
    restoreAnswers(formRef.current, draft.answers)
    const timer = setTimeout(() => {
      setAnswered(screenState(formRef.current.querySelector(`[data-screen="${currentId}"]`)))
      // Re-read from the form, so answers a draft kept from questions the
      // form no longer asks drop out of the review instead of lingering.
      setAnswers(readAnswers(formRef.current))
    })
    return () => clearTimeout(timer)
    // Once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (status === "sent") writeDraft(null)
    else if (dirty) writeDraft({ answers, currentId })
  }, [answers, currentId, dirty, status])
  // Leaving the form (in-app navigation) erases the saved answers. A reload
  // never runs this, so they survive it.
  useEffect(() => () => writeDraft(null), [])

  // A reload keeps the answers (above), but closing the tab loses them. Warn first.
  useEffect(() => {
    if (!dirty || status === "sent") return
    const warn = (event) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty, status])

  // Saved: the thank-you shows for THANKS_MS (Louie, 2026-11-26), then on to
  // the plan's sign-up. In an effect, not in handleSubmit, so the
  // beforeunload warning above is already gone when the page changes.
  useEffect(() => {
    if (status !== "sent" || !enrollUrl) return
    const timer = setTimeout(() => window.location.assign(enrollUrl), THANKS_MS)
    return () => clearTimeout(timer)
  }, [status, enrollUrl])

  // On every screen change: back to the top, and focus the new question so a
  // screen reader announces it. Skipped on first load, where the page itself
  // is what's new.
  useEffect(() => {
    if (!hasNavigated.current) return
    window.scrollTo({ top: 0, behavior: "instant" })
    const fieldset = formRef.current?.querySelector(`[data-screen="${currentId}"]`)
    if (pendingReport.current) {
      pendingReport.current = false
      const invalid = fieldset && firstInvalid(fieldset)
      if (invalid) report(invalid)
      return
    }
    document.getElementById(`q-${currentId}`)?.focus()
    // report is recreated every render; the effect only needs to run on a
    // screen change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId])

  useEffect(
    () => () => {
      clearTimeout(advanceTimer.current)
      clearTimeout(settleTimer.current)
    },
    [],
  )

  // One history entry per question, so the browser or phone back gesture steps
  // back a question instead of leaving /intake. Leaving would unmount the form
  // and silently lose every answer: in-app navigation never fires
  // beforeunload, and iOS Safari never shows it at all. The /intake entry
  // itself is tagged as the first screen.
  useEffect(() => {
    // After a reload this is the restored screen, not the first.
    window.history.replaceState({ ...window.history.state, intakeScreen: currentId }, "")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const onPop = (event) => {
      const id = event.state?.intakeScreen
      // After sending, Back means "leave the form". Each question pushed its
      // own history entry, so without this it took about twenty presses, with
      // nothing visibly happening, to get out of the confirmation. Keep going
      // back until an untagged entry (before the intake) is reached.
      if (status === "sent") {
        if (id) window.history.back()
        return
      }
      // Back with the review's Edit dialog open closes it, like Cancel, and
      // stays on the review. Stepping back a question instead left the dialog
      // open over another screen.
      if (editing) {
        window.history.pushState({ ...window.history.state, intakeScreen: currentId }, "")
        closeEdit()
        return
      }
      // No tag: the patient went back past the first question and is leaving.
      if (!id) return
      const list = visibleScreens(readAnswers(formRef.current))
      // A screen that a changed answer has since hidden falls back to the one
      // before where the patient is now.
      const fallback = list[Math.max(0, list.findIndex((screen) => screen.id === currentId) - 1)]
      goTo(list.some((screen) => screen.id === id) ? id : fallback.id, "back", { push: false })
    }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  })

  const goTo = (id, dir = "forward", { push = true } = {}) => {
    clearTimeout(advanceTimer.current)
    hasNavigated.current = true
    if (push) window.history.pushState({ ...window.history.state, intakeScreen: id }, "")
    // Yes/No cards sit in the same place on consecutive screens, so a second
    // tap landing just after the next screen appears would answer a question
    // the patient never read. The form ignores pointer input briefly while the
    // new screen settles, so that tap lands on nothing. (Cancelling the click
    // with preventDefault instead desyncs React from the radio, and the next
    // real tap on it then fires no change.)
    setSettling(true)
    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(() => setSettling(false), EARLY_TAP_MS)
    setFieldError("")
    setAnswers(readAnswers(formRef.current))
    // Coming back to a screen that already has an answer shows Continue.
    setAnswered(screenState(formRef.current.querySelector(`[data-screen="${id}"]`)))
    setKeyboardPick(false)
    pressedInput.current = null
    setDirection(dir)
    setFromId(currentId)
    setCurrentId(id)
  }

  const report = (invalid) => reportInvalid(invalid, setFieldError)

  // Back to the Edit that opened the dialog, so keyboard focus picks up where
  // the patient was. The dialog has to be gone first: while it's open, the
  // page behind it is inert and can't take focus.
  const closeEdit = () => {
    const { opener } = editing
    flushSync(() => setEditing(null))
    opener.focus()
  }

  const goNext = () => {
    const form = formRef.current
    const invalid = firstInvalid(form.querySelector(`[data-screen="${currentId}"]`))
    if (invalid) {
      report(invalid)
      return
    }
    // Recompute from the form, not state: the answer that was just picked may
    // be what reveals the next screen.
    const list = visibleScreens(readAnswers(form))
    const target = list[list.findIndex((screen) => screen.id === currentId) + 1]
    if (target) goTo(target.id)
  }

  // The review screen's Edit buttons (data-edit) open that answer's screens
  // in the edit dialog.
  const handleClick = (event) => {
    const edit = event.target.closest("[data-edit]")
    if (edit) {
      setEditing({ screenIds: edit.dataset.edit.split(" "), opener: edit })
      return
    }
    // A tap on a single-choice answer moves on, including a tap on the answer
    // already chosen (after coming back to it), which fires click but no
    // change. Arrow keys can also fire click, so only the input the pointer
    // actually pressed counts. "Enter exact" reveals a number box instead.
    // current.autoAdvance is checked first: on a screen without one, any tap
    // on an element with no name (an icon, the date field's text) matched
    // undefined === undefined and moved on to the next screen.
    const input = event.target
    if (
      current.autoAdvance &&
      input.name === current.autoAdvance &&
      pressedInput.current === input &&
      input.value !== EXACT
    ) {
      // A beat to show the selected state before moving on. Resetting the
      // timer means a quick second tap still advances only once.
      clearTimeout(advanceTimer.current)
      advanceTimer.current = setTimeout(goNext, 250)
    }
  }

  const handleChange = (event) => {
    const input = event.target
    enforceNoneExclusive(input)
    setDirty(true)
    setFieldError("")
    setAnswers(readAnswers(formRef.current))
    setAnswered(screenState(formRef.current.querySelector(`[data-screen="${currentId}"]`)))
    // Arrow keys fire change on every step through a radio group, so they
    // never auto-advance (handleClick only advances pointer taps); that keeps
    // every option reachable by keyboard. A keyboard pick reveals Continue.
    if (input.name === current.autoAdvance && pressedInput.current !== input) setKeyboardPick(true)
    pressedInput.current = null
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    // Enter in any field lands here; before the last screen it just advances.
    if (!isLast) {
      goNext()
      return
    }
    const form = event.currentTarget
    // Each screen was checked on the way through, but an Edit from the review
    // screen can change what's visible, so check every visible screen again.
    const invalid = visible.find((screen) => firstInvalid(form.querySelector(`[data-screen="${screen.id}"]`)))
    if (invalid) {
      if (invalid.id === currentId) report(firstInvalid(form.querySelector(`[data-screen="${invalid.id}"]`)))
      else {
        pendingReport.current = true
        goTo(invalid.id)
      }
      return
    }
    // Read the form before awaiting: currentTarget is only valid for the
    // lifetime of the event dispatch.
    if (status === "sending") return
    const record = buildIntakeRecord(form, cleanSource(searchParams.get("src")))
    setStatus("sending")
    // Not a retry: the queued write still goes through once back online, and
    // a second send would make a duplicate record.
    const slowTimer = setTimeout(() => setSlowSend(true), SLOW_SEND_MS)
    try {
      await submitIntakeRecord(record)
      const plan = record.visit.membershipPlan
      setEnrollUrl(offerEnrollUrl(plan, offerLive) || enrollUrlFor(plan))
      setStatus("sent")
    } catch (cause) {
      // Never fall through to the confirmation screen on a failure — it tells
      // the patient a care team has their information when nothing was stored.
      console.error("Intake submission failed:", cause.code ?? cause.message)
      setStatus("error")
    } finally {
      clearTimeout(slowTimer)
      setSlowSend(false)
    }
  }

  if (status === "sent") {
    return (
      <div className="min-h-dvh bg-paper-50">
        <Helmet>
          <title>Request Received | CorePhia</title>
          <meta name="robots" content="noindex, follow" />
          <link rel="canonical" href="https://corephia.com/intake" />
        </Helmet>
        <TopBar />
        <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
          <div className="thanks flex flex-col items-center rounded-3xl bg-paper-100 p-10 text-center">
            {/* Drawn check (index.css, "Intake thank-you"): the circle pops,
                then the tick draws. */}
            <svg viewBox="0 0 64 64" aria-hidden="true" className="size-16">
              <circle cx="32" cy="32" r="30" className="thanks-circle fill-accent-dark" />
              <path
                d="M19 33 28 42 46 23"
                pathLength="1"
                strokeDasharray="1"
                fill="none"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="thanks-tick stroke-white"
              />
            </svg>
            <h1 className="thanks-line mt-5 font-serif text-3xl text-balance text-ink-950">
              Thank you for taking the time.
            </h1>
            {enrollUrl ? (
              <>
                <p role="status" className="thanks-line mt-3 max-w-md text-ink-950/70" style={{ animationDelay: "650ms" }}>
                  Your form is saved. One step left: add your card on our secure sign-up page. You're only charged
                  once our provider accepts you. Taking you there in a moment.
                </p>
                <span aria-hidden="true" className="mt-6 h-1 w-40 overflow-hidden rounded-full bg-paper-200">
                  <span
                    className="thanks-bar block h-full rounded-full bg-accent-dark"
                    style={{ animationDuration: `${THANKS_MS}ms` }}
                  />
                </span>
                <a
                  href={enrollUrl}
                  className="mt-5 rounded-full bg-ink-950 px-6 py-3 text-sm font-semibold text-paper-50 transition-colors duration-200 ease-out-smooth hover:bg-ink-900"
                >
                  Add your card now
                </a>
              </>
            ) : (
              <>
                <p className="thanks-line mt-3 max-w-md text-ink-950/70" style={{ animationDelay: "650ms" }}>
                  Your form is saved. A member of our care team will reach out within one business day to confirm your
                  appointment.
                </p>
                <Link
                  to="/"
                  className="mt-6 rounded-full bg-ink-950 px-6 py-3 text-sm font-semibold text-paper-50 transition-colors duration-200 ease-out-smooth hover:bg-ink-900"
                >
                  Back to home
                </Link>
              </>
            )}
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-dvh overflow-x-clip bg-paper-50">
      <Helmet>
        <title>Schedule an Appointment | CorePhia Patient Intake Form</title>
        <meta
          name="description"
          content="Start your CorePhia program. Answer a few questions in our secure patient intake, about ten minutes, and your care team takes it from there."
        />
        <link rel="canonical" href="https://corephia.com/intake" />
      </Helmet>
      {!splashDone && <Splash onDone={setSplashDone} />}
      <TopBar />
      {/* inert while the splash is up, so Tab can't reach the question behind it. */}
      <main inert={!splashDone} className="mx-auto max-w-xl px-4 pt-6 pb-16 sm:px-6">
        <h1 className="sr-only">Patient intake form</h1>
        {/* How far along, so nobody quits thinking the form never ends
            (2026-11-18; Hims has none). One segment per section, each
            filling through that section's screens, so the patient sees six
            parts rather than twenty-odd questions. Only screens this patient
            will see are counted. */}
        {/* The section the patient is in widens (4 shares to everyone else's 1)
            and carries its name in a blue tag pointing at it (Louie,
            2026-11-18, option B with A's tag). Widened, the segment always fits
            its name, so the tag never runs off the edge. There is one tag, not
            one per segment, so on a new section it glides along with the
            widening segment instead of jumping (same duration and easing). */}
        <div
          role="progressbar"
          aria-label="Form progress"
          aria-valuemin={1}
          aria-valuemax={visible.length}
          aria-valuenow={position + 1}
          aria-valuetext={`${currentSection}, question ${position + 1} of ${visible.length}`}
          className="relative mb-6 pt-7"
        >
          <p
            className="absolute top-0 rounded-md bg-accent/15 px-2 py-0.5 text-xs leading-tight font-semibold whitespace-nowrap text-accent-dark transition-[left] duration-500 ease-out-smooth motion-reduce:transition-none"
            // The current segment's left edge: the shares before it of the
            // width left after the 6px gaps, plus those gaps.
            style={{
              left: `calc((100% - ${(sections.length - 1) * 6}px) * ${sectionIndex / (sections.length + 3)} + ${sectionIndex * 6}px)`,
            }}
          >
            {currentSection}
            <span
              aria-hidden="true"
              className="absolute top-full left-2.5 border-x-4 border-t-4 border-x-transparent border-t-accent/15"
            />
          </p>
          <div className="flex gap-1.5">
            {sections.map((section) => (
              <div
                key={section.name}
                className={`h-1 min-w-0 basis-0 overflow-hidden rounded-full bg-ink-950/10 transition-[flex-grow] duration-500 ease-out-smooth motion-reduce:transition-none ${section.name === currentSection ? "grow-4" : "grow"}`}
              >
                <div
                  className="h-full rounded-full bg-accent-dark transition-[width] duration-500 ease-out-smooth motion-reduce:transition-none"
                  style={{ width: `${(section.done / section.total) * 100}%` }}
                />
              </div>
            ))}
          </div>
        </div>
        {/* noValidate: validation runs per screen in goNext/handleSubmit, since
            the browser's whole-form check would trip on hidden screens. */}
        <form
          ref={formRef}
          noValidate
          onSubmit={handleSubmit}
          onChange={handleChange}
          onClick={handleClick}
          className={settling ? "pointer-events-none" : ""}
          onPointerDown={(event) => {
            pressedInput.current = event.target
          }}
        >
          {SCREENS.map((screen) => (
            <fieldset
              key={screen.id}
              data-screen={screen.id}
              aria-labelledby={`q-${screen.id}`}
              // Branch-skipped screens are disabled so the browser leaves them
              // out of both validation and FormData.
              disabled={!visible.includes(screen)}
              hidden={screen.id !== currentId}
              // relative z-10: the slide-in animation makes each screen its own
              // stacking context, so a date or select popup's z-index only
              // counts inside it, and the Back button's (rotated, so layered)
              // arrow painted over an open popup. Raised above the button row.
              className={`relative z-10 ${entranceFor(screen, direction, fromId)}`}
            >
              <h2
                id={`q-${screen.id}`}
                tabIndex={-1}
                className="font-serif text-3xl leading-tight text-balance text-ink-950 outline-none sm:text-4xl"
              >
                {/* A checkpoint's headline can depend on the answers. */}
                {typeof screen.question === "function" ? screen.question(answers) : screen.question}
              </h2>
              {screen.hint && <p className="mt-3 text-ink-950/70">{screen.hint}</p>}
              <div className="mt-8 space-y-5">{screen.render({
                  answers,
                  selectedPlan,
                  today,
                  active: screen.id === currentId,
                  step: visible.indexOf(screen),
                  total: visible.length,
                })}
              </div>
            </fieldset>
          ))}

          {status === "sending" && slowSend && isLast && (
            <div role="status" className="mt-8 rounded-2xl border border-ink-950/15 bg-paper-100 p-5">
              <p className="font-medium text-ink-950">Still sending your intake form.</p>
              <p className="mt-1 text-base text-ink-950/70">
                This is taking longer than usual, which usually means the internet connection dropped. Keep this page
                open and it will send once you are back online. If nothing changes, call us at {SUPPORT_PHONE}.
              </p>
            </div>
          )}
          {status === "error" && isLast && (
            <div role="alert" className="mt-8 rounded-2xl border border-brand-dark/30 bg-paper-100 p-5">
              <p className="font-medium text-ink-950">We could not send your intake form.</p>
              <p className="mt-1 text-base text-ink-950/70">
                Nothing was submitted, so your answers are still here. Try again in a moment. If it keeps failing,
                call us at {SUPPORT_PHONE} and we will take your intake over the phone.
              </p>
            </div>
          )}

          {fieldError && (
            <p role="alert" className="mt-6 text-base font-medium text-brand-dark">
              {fieldError}
            </p>
          )}

          {/* Continue appears once the screen has an answer; an optional
              screen offers Skip until then. Back steps one question through
              the same history entries as the phone's back gesture (see onPop),
              so both behave identically. Not on the first question (it would
              leave the intake) or on the review, where each answer has its
              own Edit. */}
          <div className="mt-10 flex items-center gap-3">
            {position > 0 && !isLast && (
              <button
                type="button"
                onClick={() => window.history.back()}
                className="-ml-2 inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-full py-2.5 pr-3 pl-2 text-base font-medium text-ink-950/60 transition-colors duration-200 ease-out-smooth hover:text-ink-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark"
              >
                <ChevronRightIcon className="size-5 rotate-180" />
                Back
              </button>
            )}
            {current.optional && !canContinue && (
              <button
                type="button"
                onClick={goNext}
                className="ml-auto cursor-pointer rounded-full px-4 py-3 text-sm font-semibold text-ink-950/70 underline-offset-4 transition-colors duration-200 ease-out-smooth hover:text-ink-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark"
              >
                Skip for now
              </button>
            )}
            {canContinue && (
              <button
                type="submit"
                disabled={status === "sending"}
                // Phones: a 48px button on the right, not the whole row
                // (Louie, 2026-11-18); Submit still spans it on the last screen.
                className={`inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-ink-950 px-7 text-base font-semibold text-paper-50 shadow-lg shadow-ink-950/20 transition-colors duration-200 ease-out-smooth hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50 disabled:cursor-not-allowed disabled:opacity-60 sm:ml-auto sm:h-14 sm:min-w-44 sm:flex-none sm:px-8 ${isLast ? "flex-1" : "ml-auto"}`}
              >
                {isLast ? (status === "sending" ? "Sending…" : "Send my form") : "Continue"}
                {!isLast && <ArrowRightIcon className="size-5" />}
              </button>
            )}
          </div>
        </form>
      </main>
      {/* Outside the intake <form>, so its fields stay out of the intake's
          FormData and its changes don't reach handleChange. */}
      {editing && (
        <EditDialog
          screenIds={editing.screenIds}
          intakeForm={formRef.current}
          intakeAnswers={answers}
          selectedPlan={selectedPlan}
          today={today}
          onSave={(copyBack) => {
            copyBack()
            flushSync(() => setAnswers(readAnswers(formRef.current)))
            copyBack()
            setAnswers(readAnswers(formRef.current))
            setDirty(true)
            closeEdit()
          }}
          onClose={closeEdit}
        />
      )}
    </div>
  )
}
