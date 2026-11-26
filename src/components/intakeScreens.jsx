// This is a data module (SCREENS, PLANS) whose helpers happen to be JSX, not a
// component module, so fast refresh reloading the page when it changes is fine.
/* oxlint-disable react/only-export-components */
import { useEffect, useState } from "react"
import { PLANS_SHOWN, PRICES_ANNOUNCED, tiers } from "../data/pricingTiers"
import { offerIsLive, offerTier } from "../data/blackFriday"
import DatePicker from "./DatePicker"
import { GOAL_PERCENTS, goalWeightFor } from "./goalMath"
import { ArrowRightIcon, CheckCircleIcon, LeafIcon, LockIcon, StethoscopeIcon, TrendingUpIcon } from "./icons"
import Select, { SET_VALUE_EVENT } from "./Select"
import { announceChange } from "./announceChange"

// A `pattern` that needs at least one character that isn't a space.
const NOT_BLANK = ".*\\S.*"

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL",
  "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME",
  "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
  "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI",
  "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
]

// The program is for adults (Terms of service): the latest birth date that is
// 18 today. Feb 29 falls back to Feb 28 in years without one.
function adultBirthdayCutoff(today) {
  const [year, month, day] = today.split("-")
  return `${Number(year) - 18}-${month}-${month === "02" && day === "29" ? "28" : day}`
}

export const PLANS = tiers.map((tier) => tier.name)
// Where each plan's membership is set up (Elation), once the form is saved.
export const enrollUrlFor = (plan) => tiers.find((tier) => tier.name === plan)?.enrollUrl ?? ""

// The four programs, in Dr. Antonious's words (CLAUDE.md, 2026-09-30).
// Dr. Antonious, 2026-11-26: only what he needs before the first visit; the
// rest of the history he takes in the consultation. The same two cancers are
// asked for the patient and for the family (Louie: both).
const CONDITIONS = [
  "Medullary thyroid cancer",
  "Multiple endocrine neoplasia type 2 (MEN 2)",
  "Vision problems",
  "Gastroparesis",
  "Chronic pancreatitis",
  "None of the above",
]

const FAMILY_HISTORY = [
  "Medullary thyroid cancer",
  "Multiple endocrine neoplasia type 2 (MEN 2)",
  "None of the above",
]

// Tap first, type only if the patient wants to (Louie, following Hims). The
// "exact" option reveals a goal-weight box instead of advancing the flow.
export const EXACT = "exact"

// Percentages (Louie, 2026-11-26), so the form can show the goal weight they
// work out to (goalMath.js). The record keeps the label, not the value.
const NOT_SURE_GOAL = "Not sure, I just need to lose weight"
const WEIGHT_LOSS_GOAL = [
  ...GOAL_PERCENTS.map((percent) => ({ value: `pct-${percent}`, label: `Lose ${percent}% of my weight` })),
  { value: EXACT, label: "I have a goal weight in mind" },
  NOT_SURE_GOAL,
]
export const goalLabel = (value) => labelFor(WEIGHT_LOSS_GOAL, value)

// Approved wording (spec, "Medication screen wording"). A preference the
// provider weighs, never a product choice: no names, forms, or prices.
const MEDICATION_INTEREST = [
  { value: "discuss", label: "Yes, I'd like to discuss it" },
  { value: "unsure", label: "Not sure" },
  { value: "no", label: "No, lifestyle program only" },
]

const SEX_OPTIONS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "intersex", label: "Intersex" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
]

const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
]

const NONE = "None of the above"

const inputClass =
  "w-full rounded-2xl border border-ink-950/15 bg-white px-4 py-3.5 text-ink-950 placeholder-ink-950/40 outline-none transition-colors duration-200 ease-out-smooth focus:border-ink-950/40 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
// The last part hides number boxes' up/down arrows: no use for a weight.

const labelClass = "mb-1.5 block text-sm font-medium text-ink-950/80"

// A weight box with "lbs" inside it. The unit is inside the <label>, so it
// is part of the field's spoken name too.
// Number boxes accept "e", "+" and "-" (1e3 is a valid number), which no
// weight or height needs, so those keys are ignored.
const plainNumberKeys = (event) => {
  if (["e", "E", "+", "-"].includes(event.key)) event.preventDefault()
}

function LbsInput(props) {
  return (
    <span className="relative block">
      <input
        type="number"
        inputMode="decimal"
        step="any"
        min="50"
        max="1000"
        required
        onKeyDown={plainNumberKeys}
        className={`${inputClass} pr-12 tabular-nums`}
        {...props}
      />
      <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-ink-950/50">lbs</span>
    </span>
  )
}

function Field({ label, required, children }) {
  return (
    <label className="flex h-full flex-col justify-end">
      <span className={labelClass}>
        {label} {required && <span className="text-brand-dark">*</span>}
      </span>
      {children}
    </label>
  )
}

// A Florida ZIP fills in City and State (Louie, 2026-11-18). The list is in
// the site (loaded the first time a ZIP is typed), so the address never goes
// to an outside service. Data: GeoNames postal codes (geonames.org), CC BY 4.0;
// rebuild from download.geonames.org/export/zip/US.zip (rows with state FL).
// Only fills a field that is empty or was filled from a ZIP before, so a city
// the patient typed is kept. Other ZIPs leave both for the patient.
let floridaZips
async function fillFromZip(event) {
  const zipInput = event.target
  const zip = zipInput.value.slice(0, 5)
  if (!/^\d{5}$/.test(zip)) return
  floridaZips ??= (await import("../data/floridaZips.json")).default
  const city = floridaZips[zip]
  if (!city || zipInput.value.slice(0, 5) !== zip) return
  const cityInput = zipInput.form.elements.namedItem("city")
  const stateSelect = zipInput.form.elements.namedItem("state")
  if (!cityInput.value.trim() || cityInput.value === cityInput.dataset.fromZip) {
    announceChange(cityInput, city)
    cityInput.dataset.fromZip = city
  }
  if (!stateSelect.value || stateSelect.value === stateSelect.dataset.fromZip) {
    stateSelect.dispatchEvent(new CustomEvent(SET_VALUE_EVENT, { detail: "FL" }))
    announceChange(stateSelect, "FL")
    stateSelect.dataset.fromZip = "FL"
  }
}

const toOption = (option) => (typeof option === "string" ? { value: option, label: option } : option)
const labelFor = (options, value) => options.map(toOption).find((option) => option.value === value)?.label ?? ""

// Big tap targets over real radio/checkbox inputs. The input covers the whole
// card (invisible, not sr-only) so a native "please pick one" bubble anchors
// to the card, and has-checked / has-focus-visible style the card from it.
// Modelled on the Hims cards: white on the page, a faint border, and selection
// shown by the border alone. It thickens as well as changing colour, so it
// doesn't rely on colour. Only multi-select shows a check, where "which ones
// did I tick" is the question.
function OptionCards({ type, name, options, required, columns = 1 }) {
  return (
    <div className={`intake-stagger grid gap-3 ${columns === 2 ? "grid-cols-2" : ""}`}>
      {options.map(toOption).map(({ value, label }) => (
        <label
          key={value}
          className="group relative flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-xl border border-ink-950/10 bg-white px-5 py-4 text-base font-medium text-ink-950 transition-colors duration-200 ease-out-smooth hover:border-ink-950/30 has-checked:border-accent-dark has-checked:ring-1 has-checked:ring-accent-dark has-checked:ring-inset has-focus-visible:ring-2 has-focus-visible:ring-accent/60 has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-paper-50"
        >
          <input
            type={type}
            name={name}
            value={value}
            required={required}
            className="absolute inset-0 size-full cursor-pointer appearance-none rounded-2xl outline-none"
          />
          <span>{label}</span>
          {type === "checkbox" && (
            <CheckCircleIcon className="size-5 shrink-0 text-accent-dark opacity-0 transition-opacity duration-200 group-has-checked:opacity-100" />
          )}
        </label>
      ))}
    </div>
  )
}

const ChoiceCards = (props) => <OptionCards type="radio" required {...props} />

// The plan step: same covering-radio pattern as OptionCards (so tapping moves
// on and "please pick one" anchors to the card), with room for the price and
// what each plan includes. Selection: thicker accent border plus a filled dot.
function PlanCards({ defaultValue }) {
  const [offerLive] = useState(offerIsLive)
  return (
    <div className="space-y-3">
      {tiers.map((plain) => {
        const tier = offerTier(plain, offerLive)
        const price = !PRICES_ANNOUNCED
          ? "price coming soon"
          : tier.saveLabel
            ? `$${tier.price} for the first month, then $${tier.wasPrice} a month`
            : `$${tier.price} a month`
        return (
          <label
            key={tier.name}
            className="group relative block cursor-pointer rounded-2xl border border-ink-950/10 bg-white p-5 transition-colors duration-200 ease-out-smooth hover:border-ink-950/30 has-checked:border-accent-dark has-checked:ring-1 has-checked:ring-accent-dark has-checked:ring-inset has-focus-visible:ring-2 has-focus-visible:ring-accent/60 has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-paper-50 sm:p-6"
          >
            <input
              type="radio"
              name="plan"
              value={tier.name}
              required
              defaultChecked={defaultValue === tier.name}
              aria-label={`${tier.name}, ${price}`}
              className="absolute inset-0 size-full cursor-pointer appearance-none rounded-2xl outline-none"
            />
            <span className="flex items-start justify-between gap-4">
              <span>
                <span className="block font-serif text-2xl leading-tight text-ink-950">{tier.name}</span>
                <span className="mt-1 block text-ink-950">
                  {PRICES_ANNOUNCED ? (
                    <>
                      <span className="font-serif text-3xl">${tier.price}</span>
                      <span className="text-sm text-ink-950/70">{tier.saveLabel ? " first month" : " a month"}</span>
                      {tier.saveLabel && (
                        <span className="block text-sm text-ink-950/70">
                          Then ${tier.wasPrice} a month.{" "}
                          <span className="font-semibold text-accent-dark">{tier.saveLabel}</span>
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-sm text-ink-950/70">Price coming soon</span>
                  )}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-ink-950/25 transition-colors duration-200 group-has-checked:border-accent-dark"
              >
                <span className="size-3 rounded-full bg-accent-dark opacity-0 transition-opacity duration-200 group-has-checked:opacity-100" />
              </span>
            </span>
            <span className="mt-3 block text-sm text-ink-950/70">{tier.description}</span>
            <span className="mt-4 block border-t border-ink-950/10 pt-4">
              {tier.highlightsLead && (
                <span className="mb-2 block text-sm font-medium text-ink-950">{tier.highlightsLead}:</span>
              )}
              <span className="block space-y-2">
                {tier.highlights.map((item) => (
                  <span key={item} className="flex items-start gap-2.5 text-sm text-ink-950/80">
                    <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-accent-dark" />
                    {item}
                  </span>
                ))}
              </span>
            </span>
          </label>
        )
      })}
      <p className="flex items-start gap-2 pt-1 text-sm text-ink-950/70">
        <LockIcon className="mt-0.5 size-4 shrink-0" />
        You're only charged once our provider accepts you.
      </p>
    </div>
  )
}
const CheckCards = (props) => <OptionCards type="checkbox" required={false} {...props} />

const lbs = (value) => (value ? `${value} lbs` : "")
// The review shows dates and phones the way the patient typed them
// (mm/dd/yyyy, (813) 555-0100); anything else is shown as is.
const usDate = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || "") ? `${iso.slice(5, 7)}/${iso.slice(8)}/${iso.slice(0, 4)}` : iso)
const usPhone = (value) => {
  const d = (value || "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "")
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : value
}
const joined = (values) => (values?.length ? values.join(", ") : "")
const detail = (gate, text) => (gate === "no" ? "None" : text)

// The goal weight under the weight answers, worked out as the patient types.
// A typed goal must be below the current weight (else Continue stays off, see
// typedGoalTooHigh in the weight screen's ready).
const typedGoalTooHigh = (a) =>
  a.weightLossGoal === EXACT && a.goalWeight && a.currentWeight && Number(a.goalWeight) >= Number(a.currentWeight)

function GoalWeightReadout({ answers }) {
  const goal = goalWeightFor(answers.currentWeight, answers.weightLossGoal, answers.goalWeight)
  return (
    <p aria-live="polite" className="min-h-6 text-ink-950/70">
      {typedGoalTooHigh(answers) ? (
        <span className="font-medium text-brand-dark">Your goal weight needs to be below your current weight.</span>
      ) : goal && answers.weightLossGoal !== EXACT ? (
        <>
          Your goal weight: <strong className="font-semibold text-ink-950">{goal} lbs</strong>
        </>
      ) : (
        ""
      )}
    </p>
  )
}

function BmiReadout({ answers }) {
  const inches = Number(answers.heightFeet) * 12 + Number(answers.heightInches || 0)
  const weight = Number(answers.currentWeight)
  const bmi = inches > 0 && weight > 0 ? ((703 * weight) / inches ** 2).toFixed(1) : ""
  return (
    <p aria-live="polite" className="min-h-6 text-ink-950/70">
      {answers.heightFeet && bmi ? `BMI ${bmi}. Your provider reviews this with you.` : ""}
    </p>
  )
}

// Counts from 0 to `to` each time a screen comes into view (`active`), after
// `delay` ms, in step with that screen's entrance. Shows `to` at once with
// reduced motion. Only runs in effects, so the prerender never touches window.
function useCountUp(to, active, delay) {
  const [shown, setShown] = useState(to)
  useEffect(() => {
    if (!active) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let frame
    let start
    // Holds at 0 for `delay` ms, then counts up over 1.3 s.
    const tick = (t) => {
      start ??= t
      const k = still ? 1 : Math.min(1, Math.max(0, (t - start - delay) / 1300))
      setShown(Math.round(to * (1 - (1 - k) ** 3)))
      if (k < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [to, active, delay])
  return shown
}

// Encouragement screens (Dr. Antonious and Louie, 2026-11-26, mockup option A):
// three screens with something to see or do, each with its own entrance
// (index.css, "Intake encouragement screens"). Draft wording: Dr. Antonious
// approves it before real patients. Never praise a health answer.

// 1. After the weight screen: the pounds to go, drawn as a path to the goal.
// The progress bar's colour grows into the card (moment-goal in index.css).
function GoalMoment({ answers, active }) {
  // The current weight as typed (212.5 stays 212.5); pounds to go are whole.
  const current = Number(answers.currentWeight)
  const goal = goalWeightFor(answers.currentWeight, answers.weightLossGoal, answers.goalWeight)
  const toGo = goal ? Math.round(current - goal) : 0
  const counted = useCountUp(toGo, active && toGo > 0, 750)
  const [picked, setPicked] = useState(null)
  if (!goal || toGo <= 0) {
    return <p className="text-ink-950/70">You don't need a number yet. Your provider can help you set one.</p>
  }
  // A third and two thirds of the way, then the goal; a small gap gives fewer
  // stops rather than repeats.
  const milestones = [...new Set([Math.round(current - toGo / 3), Math.round(current - (2 * toGo) / 3), goal])].filter(
    (weight) => weight < current,
  )
  return (
    <>
      <div className="relative isolate overflow-hidden rounded-2xl px-5 pt-4 pb-3 text-paper-50">
        <span aria-hidden="true" className="goal-card-bg absolute inset-0 -z-10 rounded-2xl bg-linear-to-br from-brand to-brand-dark" />
        <div className="goal-card-content">
          <p className="font-serif text-5xl leading-none tabular-nums">
            <span className="sr-only">{toGo} lbs to go</span>
            <span aria-hidden="true">
              {counted}
              <span className="ml-1.5 font-sans text-lg font-medium text-paper-100">lbs to go</span>
            </span>
          </p>
          <svg viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true" className="mt-2 h-24 w-full">
            <path d="M10 16 C80 20 120 56 160 68 S250 94 286 96" fill="none" strokeWidth="3" strokeLinecap="round" className="stroke-white/25" />
            <path
              d="M10 16 C80 20 120 56 160 68 S250 94 286 96"
              pathLength="1"
              strokeDasharray="1"
              fill="none"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="goal-path stroke-accent"
            />
            <circle cx="286" cy="96" r="7" className="goal-flag fill-accent" />
          </svg>
          <p className="flex justify-between text-sm text-paper-100">
            <span>{current} lbs today</span>
            <span>{goal} lbs goal</span>
          </p>
        </div>
      </div>
      <div className="goal-after space-y-3">
        <div role="group" aria-label="Milestones on the way" className="grid grid-cols-3 gap-2">
          {milestones.map((weight) => (
            <button
              key={weight}
              type="button"
              aria-pressed={picked === weight}
              onClick={() => setPicked(weight)}
              className="cursor-pointer rounded-xl border border-ink-950/10 bg-white px-2 py-2.5 font-medium tabular-nums text-ink-950 transition-colors duration-200 hover:border-ink-950/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-dark aria-pressed:border-accent-dark aria-pressed:bg-paper-100"
            >
              {weight} lbs
            </button>
          ))}
        </div>
        <p aria-live="polite" className="min-h-6 text-ink-950/70">
          {picked === null
            ? "Tap a milestone on the way."
            : picked === goal
              ? `${goal} lbs: your goal.`
              : `${picked} lbs: ${Math.round(current - picked)} lbs down.`}
        </p>
      </div>
    </>
  )
}

// 2. Before the health questions: the care team, dealt in like cards.
const CARE_TEAM = [
  ["Provider", StethoscopeIcon, "Reviews your health and guides your care."],
  ["Dietitian", LeafIcon, "Builds a meal plan around how you eat."],
  ["Exercise plan", TrendingUpIcon, "Workouts matched to your level and your goal."],
]

// Each card opens and closes; a card counts as met once it has been opened.
function TeamMoment() {
  const [met, setMet] = useState([])
  const [open, setOpen] = useState([])
  const toggle = (name) => {
    setOpen((list) => (list.includes(name) ? list.filter((item) => item !== name) : [...list, name]))
    setMet((list) => (list.includes(name) ? list : [...list, name]))
  }
  return (
    <>
      <ul className="space-y-2.5">
        {CARE_TEAM.map(([name, Icon, what]) => {
          const isOpen = open.includes(name)
          const id = `team-${name.toLowerCase().replace(/\W+/g, "-")}`
          return (
            <li
              key={name}
              className={`team-card rounded-2xl border bg-white transition-colors duration-200 ${isOpen ? "border-accent-dark" : "border-ink-950/10"}`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => toggle(name)}
                className="grid w-full cursor-pointer grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 rounded-2xl px-4 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-dark"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-paper-100 text-accent-dark">
                  <Icon className="size-5" />
                </span>
                <span className="font-semibold text-ink-950">{name}</span>
                <span className="text-sm font-semibold text-accent-dark">
                  {met.includes(name) ? "Met" : "Meet"}
                </span>
              </button>
              <p id={id} hidden={!isOpen} className="animate-fade-in -mt-1 pr-4 pb-3.5 pl-17 text-ink-950/70">
                {what}
              </p>
            </li>
          )
        })}
      </ul>
      <p aria-live="polite" className="text-ink-950/70">
        {met.length === CARE_TEAM.length ? "Your team is ready." : `${met.length} of ${CARE_TEAM.length} met`}
      </p>
    </>
  )
}

// 3. Before the profile: how far along, revealed in a circle from the button.
const PROGRESS_SECTIONS = [
  ["Your goal", true],
  ["Health", true],
  ["About you", false],
  ["Your plan", false],
]

function ProgressMoment({ active, step, total }) {
  const percent = Math.round(((step + 1) / total) * 100)
  const counted = useCountUp(percent, active, 600)
  return (
    <>
      <div className="grid place-items-center">
        <svg viewBox="0 0 150 150" aria-hidden="true" className="size-36">
          <circle cx="75" cy="75" r="60" fill="none" strokeWidth="12" className="stroke-paper-200" />
          <circle
            cx="75"
            cy="75"
            r="60"
            fill="none"
            strokeWidth="12"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - percent / 100}
            className="ring-fill origin-center -rotate-90 stroke-accent-dark"
            style={{ "--ring-to": 1 - percent / 100 }}
          />
          <text x="75" y="86" textAnchor="middle" className="fill-ink-950 font-serif text-[32px]">
            {counted}%
          </text>
        </svg>
        <span className="sr-only">{percent}% done</span>
      </div>
      <ul className="divide-y divide-ink-950/[0.07] rounded-2xl border border-ink-950/10 bg-white px-4">
        {PROGRESS_SECTIONS.map(([label, done], index) => (
          <li key={label} className={`flex items-center gap-3 py-3 ${done ? "text-ink-950" : "font-medium text-ink-950/70"}`}>
            {done ? (
              <CheckCircleIcon className="progress-tick size-6 shrink-0 text-accent-dark" style={{ "--tick-i": index }} />
            ) : (
              <span aria-hidden="true" className="mx-1 size-4 shrink-0 rounded-full border-2 border-ink-950/30" />
            )}
            <span>
              {label}
              <span className="sr-only">{done ? ", done" : index === 2 ? ", next" : ""}</span>
            </span>
            {index === 2 && (
              <span aria-hidden="true" className="ml-auto rounded-md bg-paper-100 px-2 py-0.5 text-xs font-semibold text-accent-dark">
                Next
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}

// Each row: label, value, and the screen(s) its Edit opens in the edit dialog.
// A Yes/No gate and its follow-up open together, so switching to Yes shows
// the follow-up box right there.
const REVIEW_SECTIONS = [
  {
    title: "Your goal",
    rows: (a) => [
      ["Current weight", lbs(a.currentWeight), ["goal-weight"]],
      ["Goal", goalLabel(a.weightLossGoal), ["goal-weight"]],
      ["Goal weight", lbs(goalWeightFor(a.currentWeight, a.weightLossGoal, a.goalWeight) ?? ""), ["goal-weight"]],
      ["Height", a.heightFeet ? `${a.heightFeet} ft ${a.heightInches || 0} in` : "", ["goal-weight"]],
      ["Highest adult weight", lbs(a.highestWeight), ["goal-weight"]],
      ["Weight loss medication", labelFor(MEDICATION_INTEREST, a.medicationInterest), ["medication-interest"]],
    ],
  },
  {
    title: "Health",
    rows: (a) => [
      ["Conditions", joined(a.conditions), ["conditions"]],
      ["Allergies", detail(a.hasAllergies, a.allergies), ["has-allergies", "allergies"]],
      ["Family history", joined(a.familyHistory), ["family-history"]],
      ["Family history detail", a.familyHistoryNotes, ["family-history"]],
    ],
  },
  {
    title: "About you",
    rows: (a) => [
      ["Name", [a.firstName, a.lastName].filter(Boolean).join(" "), ["profile"]],
      ["Date of birth", usDate(a.dob), ["profile"]],
      ["Sex assigned at birth", labelFor(SEX_OPTIONS, a.sexAssigned), ["profile"]],
      ["Phone", usPhone(a.phone), ["profile"]],
      ["Email", a.email, ["profile"]],
      ["Address", [a.address, a.city, [a.state, a.zip].filter(Boolean).join(" ")].filter(Boolean).join(", "), ["profile"]],
    ],
  },
  {
    title: "Your plan",
    rows: (a) => (PLANS_SHOWN ? [["Plan", a.plan, ["plan"]]] : []),
  },
]

// The progress bar's section name for each screen, from the review's own
// sections (so a new screen gets one by being added there). The review screen
// itself is "Review".
// Encouragement screens aren't on the review, so they're listed by hand, each
// in the section it closes (sections must stay contiguous in SCREENS).
const SECTION_BY_SCREEN = {
  ...Object.fromEntries(
    REVIEW_SECTIONS.flatMap((section) => section.rows({}).flatMap(([, , screens]) => screens.map((id) => [id, section.title]))),
  ),
  "moment-goal": "Your goal",
  "moment-team": "Your goal",
  "moment-progress": "Health",
}
export const sectionFor = (screenId) => SECTION_BY_SCREEN[screenId] ?? "Review"

// Edit buttons carry data-edit (the screen ids); PatientIntakeForm handles
// the click at the form and opens the edit dialog, so no callback has to be
// passed into render.
function Review({ answers }) {
  return (
    <div className="space-y-4">
      {REVIEW_SECTIONS.map((section) => ({ section, rows: section.rows(answers) }))
        .filter(({ rows }) => rows.length)
        .map(({ section, rows }) => (
          <section key={section.title} className="rounded-xl border border-ink-950/10 bg-white p-5">
            <h3 className="font-serif text-lg text-ink-950">{section.title}</h3>
            <dl className="mt-2 divide-y divide-ink-950/[0.07] text-sm">
              {rows.map(([label, value, screens]) => (
                <div key={label} className="grid gap-x-4 gap-y-0.5 py-2.5 last:pb-0 sm:grid-cols-[11rem_1fr]">
                  <dt className="text-ink-950/70">{label}</dt>
                  <dd className="flex items-start justify-between gap-3">
                    <span className={`min-w-0 wrap-break-word ${value ? "text-ink-950" : "text-ink-950/45"}`}>
                      {value || "Not answered"}
                    </span>
                    <button
                      type="button"
                      data-edit={screens.join(" ")}
                      className="-my-1 -mr-2 shrink-0 cursor-pointer rounded-full px-2 py-1 font-semibold text-accent-dark underline-offset-4 transition-colors duration-200 ease-out-smooth hover:text-brand-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark"
                    >
                      Edit<span className="sr-only"> {label.toLowerCase()}</span>
                    </button>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
    </div>
  )
}

// Order is the flow order. showIf may only read answers from screens before
// it, so a screen can never hide itself or anything it depends on.
// `entrance` replaces the usual slide-in when moving forward onto a screen
// (the encouragement screens' own transitions, index.css).
export const SCREENS = [
  {
    id: "goal-weight",
    question: "What's your weight loss goal?",
    // Builds up as the patient answers (Louie's idea): the goal, then their
    // current weight and the goal weight it works out to, then height and
    // highest weight (one screen, Dr. Antonious 2026-11-26). autoFocus fires
    // when each box first appears, so the keyboard follows along.
    ready: (a) =>
      Boolean(
        a.weightLossGoal &&
          a.currentWeight &&
          a.heightFeet &&
          a.highestWeight &&
          (a.weightLossGoal !== EXACT || a.goalWeight) &&
          !typedGoalTooHigh(a),
      ),
    render: ({ answers }) => (
      <>
        <ChoiceCards name="weightLossGoal" options={WEIGHT_LOSS_GOAL} />
        {answers.weightLossGoal && (
          <>
            <div className={answers.weightLossGoal === EXACT ? "grid grid-cols-[1fr_auto_1fr] gap-3" : ""}>
              <Field label="Current weight" required>
                <LbsInput name="currentWeight" autoFocus />
              </Field>
              {answers.weightLossGoal === EXACT && (
                <>
                  <ArrowRightIcon aria-hidden="true" className="mb-4.75 size-4 self-end text-ink-950/40" />
                  <Field label="Goal weight" required>
                    <LbsInput name="goalWeight" autoFocus={Boolean(answers.currentWeight)} />
                  </Field>
                </>
              )}
            </div>
            <GoalWeightReadout answers={answers} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Height, feet" required>
                <input name="heightFeet" type="number" inputMode="numeric" onKeyDown={plainNumberKeys} min="3" max="8" required placeholder="5" className={inputClass} />
              </Field>
              <Field label="Inches" required>
                <input name="heightInches" type="number" inputMode="numeric" onKeyDown={plainNumberKeys} min="0" max="11" required placeholder="10" className={inputClass} />
              </Field>
            </div>
            <BmiReadout answers={answers} />
            <Field label="Highest adult weight" required>
              <LbsInput name="highestWeight" />
            </Field>
          </>
        )}
      </>
    ),
  },
  {
    id: "moment-goal",
    question: (a) => (a.weightLossGoal === NOT_SURE_GOAL ? "You're in the right place." : "Great goal."),
    ready: () => true,
    entrance: "moment-goal",
    render: ({ answers, active }) => <GoalMoment answers={answers} active={active} />,
  },
  {
    id: "medication-interest",
    question: "Are you interested in weight loss medication?",
    hint: "A provider decides whether it's appropriate for you.",
    autoAdvance: "medicationInterest",
    render: () => <ChoiceCards name="medicationInterest" options={MEDICATION_INTEREST} />,
  },
  {
    id: "moment-team",
    question: "Three people, one plan.",
    hint: "Meet your care team.",
    ready: () => true,
    entrance: "moment-team",
    render: () => <TeamMoment />,
  },
  {
    id: "conditions",
    question: "Do you have any of these conditions?",
    hint: "Select all that apply.",
    render: () => <CheckCards name="conditions" options={CONDITIONS} />,
  },
  {
    id: "has-allergies",
    question: "Do you have any allergies?",
    hint: "Medications, foods, or anything else.",
    autoAdvance: "hasAllergies",
    render: () => <ChoiceCards name="hasAllergies" options={YES_NO} columns={2} />,
  },
  {
    id: "allergies",
    question: "What are you allergic to?",
    showIf: (a) => a.hasAllergies === "yes",
    render: () => (
      <Field label="Allergies" required>
        <textarea name="allergies" maxLength={2000} rows={3} required className={inputClass} />
      </Field>
    ),
  },
  {
    id: "family-history",
    question: "Do any of these run in your immediate family?",
    hint: "Parents, siblings, or children. Select all that apply.",
    render: ({ answers }) => (
      <>
        <CheckCards name="familyHistory" options={FAMILY_HISTORY} />
        {answers.familyHistory?.some((value) => value !== NONE) && (
          <Field label="Who was affected, and at what age, if you know">
            <textarea name="familyHistoryNotes" maxLength={2000} rows={2} className={inputClass} />
          </Field>
        )}
      </>
    ),
  },
  {
    id: "moment-progress",
    question: "Great job. Two steps left.",
    ready: () => true,
    entrance: "moment-progress",
    render: ({ active, step, total }) => <ProgressMoment active={active} step={step} total={total} />,
  },
  {
    // Everything personal on one page, near the end (Dr. Antonious: people
    // fill it in once they've come this far).
    id: "profile",
    question: "Create your personal profile.",
    render: ({ today }) => (
      <div className="grid gap-5 sm:grid-cols-2">
        {/* NOT_BLANK: spaces alone pass `required` but are trimmed to nothing on
            send, which the database then refuses, with no way for the patient to
            tell why. maxLength matches those limits (firestore.rules). */}
        <Field label="First name" required>
          <input
            name="firstName"
            type="text"
            required
            maxLength={100}
            pattern={NOT_BLANK}
            title="Enter your first name"
            autoComplete="given-name"
            className={inputClass}
          />
        </Field>
        <Field label="Last name" required>
          <input
            name="lastName"
            type="text"
            required
            maxLength={100}
            pattern={NOT_BLANK}
            title="Enter your last name"
            autoComplete="family-name"
            className={inputClass}
          />
        </Field>
        <Field label="Date of birth" required>
          <DatePicker name="dob" required max={adultBirthdayCutoff(today)} ariaLabel="Date of birth" />
        </Field>
        <Field label="Sex assigned at birth" required>
          <Select name="sexAssigned" required placeholder="Select one" options={SEX_OPTIONS} ariaLabel="Sex assigned at birth" />
        </Field>
        <Field label="Phone number" required>
          <input
            name="phone"
            type="tel"
            required
            maxLength={40}
            pattern=".*[0-9].*"
            title="Enter a phone number"
            autoComplete="tel"
            className={inputClass}
          />
        </Field>
        <Field label="Email address" required>
          <input
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            // Hyphens escaped: browsers compile `pattern` with the `v` flag,
            // where an unescaped `-` in a class is a syntax error and the whole
            // pattern silently stops validating.
            pattern="[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}"
            title="Enter a full email address, like name@example.com"
            className={inputClass}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Street address" required>
            <input name="address" type="text" required pattern={NOT_BLANK} maxLength={200} autoComplete="address-line1" className={inputClass} />
          </Field>
        </div>
        {/* ZIP first: a Florida ZIP fills City and State (fillFromZip). */}
        <div className="grid grid-cols-[1fr_6rem] gap-5 sm:col-span-2 sm:grid-cols-[8rem_1fr_7rem]">
          <div className="col-span-2 sm:col-span-1">
            <Field label="ZIP code" required>
              <input
                name="zip"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{5}(-[0-9]{4})?"
                required
                autoComplete="postal-code"
                onChange={fillFromZip}
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="City" required>
            <input name="city" type="text" required pattern={NOT_BLANK} maxLength={100} autoComplete="address-level2" className={inputClass} />
          </Field>
          <Field label="State" required>
            <Select name="state" required placeholder="State" options={US_STATES} ariaLabel="State" />
          </Field>
        </div>
      </div>
    ),
  },
  {
    // The last question (Louie, 2026-11-13): after the form is saved, the
    // patient goes to this plan's Elation sign-up (enrollUrlFor). No "not
    // sure" option. ?plan= from the Membership page preselects it.
    id: "plan",
    question: "Choose your membership plan.",
    hint: "After you send your form, you'll set up your membership on our secure sign-up page.",
    showIf: () => PLANS_SHOWN,
    autoAdvance: "plan",
    render: ({ selectedPlan }) => <PlanCards defaultValue={selectedPlan} />,
  },
  {
    id: "review",
    question: "Review and sign.",
    hint: "Check your answers. Tap Edit next to any answer to change it before you sign.",
    render: ({ answers, today }) => (
      <>
        <Review answers={answers} />
        <div className="space-y-3">
          <label className="flex items-start gap-3 rounded-2xl bg-paper-100 px-4 py-3.5 text-base text-ink-950">
            <input
              type="checkbox"
              name="consentTelehealth"
              required
              className="mt-0.5 size-5 shrink-0 rounded border-ink-950/30 text-accent-dark focus:ring-accent-dark"
            />
            <span>
              I consent to receive telehealth services from CorePhia and understand the associated risks and benefits.{" "}
              <span className="text-brand-dark">*</span>
            </span>
          </label>
          <label className="flex items-start gap-3 rounded-2xl bg-paper-100 px-4 py-3.5 text-base text-ink-950">
            <input
              type="checkbox"
              name="consentHipaa"
              required
              className="mt-0.5 size-5 shrink-0 rounded border-ink-950/30 text-accent-dark focus:ring-accent-dark"
            />
            <span>
              I acknowledge that I have received and reviewed the{" "}
              <a
                href="/privacy-practices"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-accent-dark underline underline-offset-4"
              >
                Notice of Privacy Practices
              </a>{" "}
              (HIPAA).{" "}
              <span className="text-brand-dark">*</span>
            </span>
          </label>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Electronic signature (type your full legal name)" required>
            <input
              name="signature"
              type="text"
              required
              maxLength={200}
              pattern={NOT_BLANK}
              title="Type your full legal name"
              placeholder="Full legal name"
              className={inputClass}
            />
          </Field>
          <Field label="Date" required>
            <input name="signatureDate" type="date" required defaultValue={today} readOnly className={inputClass} />
          </Field>
        </div>
      </>
    ),
  },
]
