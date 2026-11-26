// This is a data module (SCREENS, PLANS) whose helpers happen to be JSX, not a
// component module, so fast refresh reloading the page when it changes is fine.
/* oxlint-disable react/only-export-components */
import { useState } from "react"
import { PLANS_SHOWN, PRICES_ANNOUNCED, tiers } from "../data/pricingTiers"
import { offerIsLive, offerTier } from "../data/blackFriday"
import DatePicker from "./DatePicker"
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
const FOCUS_OPTIONS = ["Medical care", "Dietitian services", "Comprehensive Exercise Plan", "Follow-ups", "Not sure yet"]

const PREFERRED_TIMES = ["Morning (8am - 12pm)", "Afternoon (12pm - 4pm)", "Evening (4pm - 7pm)"]

const CONDITIONS = [
  "Diabetes or prediabetes",
  "High blood pressure",
  "High cholesterol",
  "Heart disease",
  "Cancer (current or past)",
  "Thyroid disorder",
  "Kidney disease",
  "Fatty liver disease",
  "PCOS",
  "Sleep apnea",
  "Anxiety or depression",
  "None of the above",
]

const FAMILY_HISTORY = [
  "Cancer",
  "Diabetes",
  "Heart disease",
  "High blood pressure",
  "Stroke",
  "Thyroid disorder",
  "Obesity",
  "None of the above",
]

const TOBACCO_STATUS = [
  "Never used tobacco",
  "Former smoker",
  "Current smoker",
  "Vape / e-cigarettes only",
  "Other tobacco use",
]

const ALCOHOL_USE = [
  "None",
  "Occasionally (1-2 drinks per week)",
  "Moderately (3-7 drinks per week)",
  "Frequently (8 or more drinks per week)",
]

const WATER_INTAKE = ["Less than 2 glasses a day", "2-4 glasses a day", "5-7 glasses a day", "8 or more glasses a day"]

const EXERCISE_FREQUENCY = ["None right now", "1-2 days per week", "3-4 days per week", "5 or more days per week"]

// Tap first, type only if the patient wants to (Louie, following Hims). The
// "exact" option reveals a number box instead of advancing the flow.
export const EXACT = "exact"

const WEIGHT_LOSS_GOAL = [
  "Losing 1-15 lbs",
  "Losing 16-50 lbs",
  "Losing 51+ lbs",
  "Not sure, I just need to lose weight",
  { value: EXACT, label: "I have a goal weight in mind" },
]

const MEALS_PER_DAY = ["1", "2", "3", "4 or more", "It varies"]

const DAILY_CALORIES = [
  "Under 1,500",
  "1,500 to 2,000",
  "2,000 to 2,500",
  "Over 2,500",
  "Not sure",
  { value: EXACT, label: "I'll enter a number" },
]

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
function LbsInput(props) {
  return (
    <span className="relative block">
      <input type="number" inputMode="decimal" step="any" min="50" max="1000" required className={`${inputClass} pr-12 tabular-nums`} {...props} />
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
    <div className={`grid gap-3 ${columns === 2 ? "grid-cols-2" : ""}`}>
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
        const price = PRICES_ANNOUNCED ? `$${tier.price} a month` : "price coming soon"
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
                      <span className="text-sm text-ink-950/70"> a month</span>
                      {tier.saveLabel && (
                        <span className="ml-2 text-sm font-semibold whitespace-nowrap text-accent-dark">
                          {tier.saveLabel}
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

// Pounds from the current weight to an exact goal weight (NaN or <= 0 when
// there is no exact goal below it). Used by the goal readout and checkpoint.
const lbsToGo = (answers) => Math.round((Number(answers.currentWeight) - Number(answers.goalWeight)) * 10) / 10

function GoalReadout({ answers }) {
  const toGo = lbsToGo(answers)
  return (
    <p aria-live="polite" className="min-h-6 text-ink-950/70">
      {answers.goalWeight && toGo > 0 ? `That's ${toGo} lbs to your goal.` : ""}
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

// Checkpoint 1's card: the goal the patient gave, big. An exact goal shows
// the pounds to go, a range shows the range, "Not sure" shows no card. The
// line is decoration (aria-hidden), not a forecast. Paper text on the brand
// gradient (dark text fails contrast there).
function GoalCard({ answers }) {
  const goal = answers.weightLossGoal
  const value =
    goal === EXACT
      ? lbsToGo(answers) > 0 && `${lbsToGo(answers)} lbs`
      : WEIGHT_LOSS_GOAL.slice(0, 3).includes(goal) && goal.replace(/^Losing /, "")
  if (!value) return null
  return (
    <div className="overflow-hidden rounded-2xl bg-linear-to-br from-brand to-brand-dark px-5 pt-4 pb-2 text-paper-50">
      <p className="font-serif text-5xl leading-tight">
        <span className="sr-only">Your goal: </span>
        {value}
      </p>
      <svg viewBox="0 0 300 50" preserveAspectRatio="none" aria-hidden="true" className="mt-1 h-10 w-full">
        <path
          d="M0 10 C60 12 90 26 150 30 S250 42 296 42"
          pathLength="1"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="animate-draw-line text-accent"
        />
        <circle cx="296" cy="42" r="4" className="fill-accent" />
      </svg>
    </div>
  )
}

const CARE_TEAM = [
  ["Provider", StethoscopeIcon],
  ["Dietitian", LeafIcon],
  ["Exercise plan", TrendingUpIcon],
]

function CareTeam() {
  return (
    <ul aria-label="Your care team" className="flex flex-wrap gap-2">
      {CARE_TEAM.map(([label, Icon]) => (
        <li key={label} className="flex items-center gap-2 rounded-full border border-ink-950/10 bg-white py-1.5 pr-4 pl-1.5 font-medium text-ink-950">
          <span className="grid size-8 place-items-center rounded-full bg-paper-100 text-accent-dark">
            <Icon className="size-4.5" />
          </span>
          {label}
        </li>
      ))}
    </ul>
  )
}

// Checkpoint 2: how far along the patient is. Fixed, since this screen only
// ever follows the Lifestyle section.
const CHECKLIST = [
  ["Your goal", true],
  ["Health", true],
  ["Lifestyle", true],
  ["About you and your first visit", false],
]

function SectionChecklist() {
  return (
    <ul className="divide-y divide-ink-950/[0.07] rounded-2xl border border-ink-950/10 bg-white px-4">
      {CHECKLIST.map(([label, done]) => (
        <li key={label} className={`flex items-center gap-3 py-3.5 ${done ? "text-ink-950" : "font-medium text-ink-950/70"}`}>
          {done ? (
            <CheckCircleIcon className="size-6 shrink-0 text-accent-dark" />
          ) : (
            <span aria-hidden="true" className="mx-1 size-4 shrink-0 rounded-full border-2 border-ink-950/30" />
          )}
          <span>
            {label}
            <span className="sr-only">{done ? ", done" : ", next"}</span>
          </span>
          {!done && (
            <span aria-hidden="true" className="ml-auto rounded-md bg-paper-100 px-2 py-0.5 text-xs font-semibold text-accent-dark">
              Next
            </span>
          )}
        </li>
      ))}
    </ul>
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
      ["Goal", a.weightLossGoal === EXACT ? lbs(a.goalWeight) : a.weightLossGoal, ["goal-weight"]],
      ["Height", a.heightFeet ? `${a.heightFeet} ft ${a.heightInches || 0} in` : "", ["height"]],
      ["Highest adult weight", lbs(a.highestWeight), ["highest-weight"]],
      ["Weight loss medication", labelFor(MEDICATION_INTEREST, a.medicationInterest), ["medication-interest"]],
    ],
  },
  {
    title: "Health",
    rows: (a) => [
      ["Conditions", joined(a.conditions), ["conditions"]],
      ["Medications", detail(a.hasMedications, a.medications), ["has-medications", "medications"]],
      ["Allergies", detail(a.hasAllergies, a.allergies), ["has-allergies", "allergies"]],
      ["Surgeries", detail(a.hasSurgeries, a.surgeries), ["surgeries"]],
      ["Previous weight loss treatment", detail(a.hasPriorTreatment, a.priorWeightLossTreatment), ["prior-treatment"]],
      ["Family history", joined(a.familyHistory), ["family-history"]],
      ["Family history detail", a.familyHistoryNotes, ["family-history"]],
    ],
  },
  {
    title: "Lifestyle",
    rows: (a) => [
      ["Tobacco", a.tobacco, ["tobacco"]],
      ["Alcohol", a.alcohol, ["alcohol"]],
      ["Water", a.waterIntake, ["water"]],
      ["Exercise", a.exerciseFrequency, ["exercise"]],
      ["Meals per day", a.mealsPerDay, ["meals"]],
      ["Daily calories", a.dailyCaloriesRange === EXACT ? a.dailyCalories : a.dailyCaloriesRange, ["calories"]],
      ["How you eat", a.dietNotes, ["eating"]],
    ],
  },
  {
    title: "About you",
    rows: (a) => [
      ["Name", [a.firstName, a.lastName].filter(Boolean).join(" "), ["about-you"]],
      ["Date of birth", usDate(a.dob), ["about-you"]],
      ["Sex assigned at birth", labelFor(SEX_OPTIONS, a.sexAssigned), ["about-you"]],
      ["Phone", usPhone(a.phone), ["contact"]],
      ["Email", a.email, ["contact"]],
      ["Address", [a.address, a.city, [a.state, a.zip].filter(Boolean).join(" ")].filter(Boolean).join(", "), ["contact"]],
    ],
  },
  {
    title: "Visit",
    rows: (a) => [
      ...(PLANS_SHOWN ? [["Plan", a.plan, ["plan"]]] : []),
      ["Focus", a.appointmentType, ["visit"]],
      ["Preferred date", usDate(a.preferredDate), ["visit"]],
      ["Preferred time", a.preferredTime, ["visit"]],
      ["Notes", a.notes, ["visit"]],
    ],
  },
]

// The progress bar's section name for each screen, from the review's own
// sections (so a new screen gets one by being added there). The review screen
// itself is "Review".
// Checkpoints aren't on the review, so they're listed by hand, each in the
// section it closes (sections must stay contiguous in SCREENS).
const SECTION_BY_SCREEN = {
  ...Object.fromEntries(
    REVIEW_SECTIONS.flatMap((section) => section.rows({}).flatMap(([, , screens]) => screens.map((id) => [id, section.title]))),
  ),
  "checkpoint-goal": "Your goal",
  "checkpoint-health": "Lifestyle",
}
export const sectionFor = (screenId) => SECTION_BY_SCREEN[screenId] ?? "Review"

// Edit buttons carry data-edit (the screen ids); PatientIntakeForm handles
// the click at the form and opens the edit dialog, so no callback has to be
// passed into render.
function Review({ answers }) {
  return (
    <div className="space-y-4">
      {REVIEW_SECTIONS.map((section) => (
        <section key={section.title} className="rounded-xl border border-ink-950/10 bg-white p-5">
          <h3 className="font-serif text-lg text-ink-950">{section.title}</h3>
          <dl className="mt-2 divide-y divide-ink-950/[0.07] text-sm">
            {section.rows(answers).map(([label, value, screens]) => (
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
export const SCREENS = [
  {
    id: "goal-weight",
    question: "What's your weight loss goal?",
    // Builds up as the patient answers (Louie's idea): the goal, then their
    // current weight, then Continue once that weight is in. autoFocus fires
    // when each box first appears, so the keyboard follows along.
    ready: (a) => Boolean(a.weightLossGoal && a.currentWeight),
    render: ({ answers }) => (
      <>
        <ChoiceCards name="weightLossGoal" options={WEIGHT_LOSS_GOAL} />
        {answers.weightLossGoal && (
          <>
            {/* Current, then goal beside it (Louie, 2026-11-18). The goal box
                takes focus only when it appears after the current weight is
                in; appearing together, the current weight comes first. */}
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
            <GoalReadout answers={answers} />
          </>
        )}
      </>
    ),
  },
  {
    id: "height",
    question: "How tall are you?",
    render: ({ answers }) => (
      <>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Feet" required>
            <input name="heightFeet" type="number" inputMode="numeric" min="3" max="8" required placeholder="5" className={inputClass} />
          </Field>
          <Field label="Inches" required>
            <input name="heightInches" type="number" inputMode="numeric" min="0" max="11" required placeholder="10" className={inputClass} />
          </Field>
        </div>
        <BmiReadout answers={answers} />
      </>
    ),
  },
  {
    id: "highest-weight",
    question: "What's the most you've weighed as an adult?",
    render: () => (
      <Field label="Highest adult weight" required>
        <LbsInput name="highestWeight" autoFocus />
      </Field>
    ),
  },
  {
    id: "medication-interest",
    question: "Have you used, or are you interested in, weight loss medication?",
    hint: "A provider decides whether it's appropriate for you.",
    autoAdvance: "medicationInterest",
    render: () => <ChoiceCards name="medicationInterest" options={MEDICATION_INTEREST} />,
  },
  // Checkpoints (meeting 2026-11-20): a short, encouraging pause between
  // sections, no inputs. Draft copy; Dr. Antonious approves it before real
  // patients. Never praise a health answer here.
  {
    id: "checkpoint-goal",
    question: (a) => (a.weightLossGoal === WEIGHT_LOSS_GOAL[3] ? "You're in the right place." : "Great goal."),
    ready: () => true,
    render: ({ answers }) => (
      <>
        <GoalCard answers={answers} />
        <CareTeam />
        <p className="text-ink-950/70">Next: a few health questions.</p>
      </>
    ),
  },
  {
    id: "conditions",
    question: "Do you have any of these conditions?",
    hint: "Select all that apply.",
    render: () => <CheckCards name="conditions" options={CONDITIONS} />,
  },
  {
    id: "has-medications",
    question: "Do you take any medications right now?",
    hint: "Include vitamins and supplements.",
    autoAdvance: "hasMedications",
    render: () => <ChoiceCards name="hasMedications" options={YES_NO} columns={2} />,
  },
  {
    id: "medications",
    question: "Which medications do you take?",
    hint: "Include the dose if you know it.",
    showIf: (a) => a.hasMedications === "yes",
    render: () => (
      <Field label="Medications and doses" required>
        <textarea name="medications" maxLength={2000} rows={4} required className={inputClass} />
      </Field>
    ),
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
    id: "surgeries",
    question: "Have you had any surgeries?",
    render: ({ answers }) => (
      <>
        <ChoiceCards name="hasSurgeries" options={YES_NO} columns={2} />
        {answers.hasSurgeries === "yes" && (
          <Field label="Which surgeries, and roughly when?" required>
            <textarea name="surgeries" maxLength={2000} rows={3} required className={inputClass} />
          </Field>
        )}
      </>
    ),
  },
  {
    id: "prior-treatment",
    question: "Have you tried a weight loss program, medication, or surgery before?",
    render: ({ answers }) => (
      <>
        <ChoiceCards name="hasPriorTreatment" options={YES_NO} columns={2} />
        {answers.hasPriorTreatment === "yes" && (
          <Field label="What you tried, and how it went" required>
            <textarea name="priorWeightLossTreatment" maxLength={2000} rows={3} required className={inputClass} />
          </Field>
        )}
      </>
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
    id: "tobacco",
    question: "Do you use tobacco or nicotine?",
    autoAdvance: "tobacco",
    render: () => <ChoiceCards name="tobacco" options={TOBACCO_STATUS} />,
  },
  {
    id: "alcohol",
    question: "How much alcohol do you drink?",
    autoAdvance: "alcohol",
    render: () => <ChoiceCards name="alcohol" options={ALCOHOL_USE} />,
  },
  {
    id: "water",
    question: "How much water do you drink a day?",
    autoAdvance: "waterIntake",
    render: () => <ChoiceCards name="waterIntake" options={WATER_INTAKE} />,
  },
  {
    id: "exercise",
    question: "How often do you exercise right now?",
    autoAdvance: "exerciseFrequency",
    render: () => <ChoiceCards name="exerciseFrequency" options={EXERCISE_FREQUENCY} />,
  },
  {
    id: "meals",
    question: "How many meals do you eat on a typical day?",
    autoAdvance: "mealsPerDay",
    render: () => <ChoiceCards name="mealsPerDay" options={MEALS_PER_DAY} />,
  },
  {
    id: "calories",
    question: "About how many calories do you eat a day?",
    hint: "Your best guess is fine.",
    autoAdvance: "dailyCaloriesRange",
    render: ({ answers }) => (
      <>
        <ChoiceCards name="dailyCaloriesRange" options={DAILY_CALORIES} />
        {answers.dailyCaloriesRange === EXACT && (
          <Field label="Calories per day" required>
            <input name="dailyCalories" type="number" inputMode="numeric" min="0" max="20000" required className={inputClass} />
          </Field>
        )}
      </>
    ),
  },
  {
    id: "eating",
    question: "What does a typical day of eating look like?",
    hint: "Optional. Your dietitian uses this to build your plan.",
    optional: true,
    render: () => (
      <Field label="A typical day of eating">
        <textarea
          name="dietNotes"
          maxLength={2000}
          rows={4}
          placeholder="Snacking habits, dietary restrictions, or anything else we should know"
          className={inputClass}
        />
      </Field>
    ),
  },
  {
    id: "checkpoint-health",
    question: "Nice work. The health questions are done.",
    ready: () => true,
    render: () => (
      <>
        <SectionChecklist />
        <p className="text-ink-950/70">Your dietitian uses these answers to shape your plan.</p>
      </>
    ),
  },
  {
    id: "about-you",
    question: "A little about you.",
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
      </div>
    ),
  },
  {
    id: "contact",
    question: "How can we reach you?",
    render: () => (
      <div className="grid gap-5 sm:grid-cols-2">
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
    id: "visit",
    question: "Let's plan your first visit.",
    render: ({ today }) => (
      <>
        <div>
          <p className={labelClass}>
            What would you like to focus on first? <span className="text-brand-dark">*</span>
          </p>
          <ChoiceCards name="appointmentType" options={FOCUS_OPTIONS} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Preferred time" required>
            <Select
              name="preferredTime"
              required
              placeholder="Select a preferred time"
              options={PREFERRED_TIMES}
              ariaLabel="Preferred time"
            />
          </Field>
          <Field label="Preferred date" required>
            <DatePicker name="preferredDate" required min={today} ariaLabel="Preferred date" />
          </Field>
        </div>
        <Field label="Anything else you'd like to discuss?">
          <textarea name="notes" maxLength={2000} rows={3} className={inputClass} />
        </Field>
      </>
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
