// Synthetic records for reviewing the dashboard before real intake data exists.
// Deliberately fake names and no real contact details — this is not PHI, and it
// only ever loads in the dev server (see usingSeedData in firebase.js).
// The shape mirrors buildIntakeRecord() in PatientIntakeForm.jsx exactly, so
// swapping to live Firestore records needs no dashboard changes.

const FIRST_NAMES = [
  "Avery", "Jordan", "Riley", "Casey", "Morgan", "Quinn", "Reese", "Devon",
  "Harper", "Elliot", "Rowan", "Sasha", "Micah", "Noel", "Blair", "Tatum",
]
const LAST_NAMES = [
  "Okafor", "Lindqvist", "Marchetti", "Delacroix", "Ferreira", "Nakamura",
  "Abernathy", "Voss", "Calloway", "Ibarra", "Petrov", "Nwosu",
]

// The intake's lists since 2026-11-26 (components/intakeScreens.jsx).
const CONDITIONS = [
  "Medullary thyroid cancer",
  "Multiple endocrine neoplasia type 2 (MEN 2)",
  "Vision problems",
  "Gastroparesis",
  "Chronic pancreatitis",
]
const FAMILY_HISTORY = ["Medullary thyroid cancer", "Multiple endocrine neoplasia type 2 (MEN 2)"]
const GOAL_PERCENTS = [10, 15, 20]
const STATES = ["FL", "FL", "FL", "FL", "FL", "GA", "GA", "AL", "TX", "NY", "NC", "SC"]

// Seeded so the dashboard shows the same figures on every reload; random data
// that shifts on refresh reads as a bug.
function createRandom(seed) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

function buildSeedRecords(count) {
  const random = createRandom(20260914)
  const pick = (list) => list[Math.floor(random() * list.length)]
  const records = []

  for (let index = 0; index < count; index += 1) {
    // Spread submissions across the last ~10 weeks, mildly weighted toward
    // recent so the weekly chart reads as a growing practice rather than a spike.
    const daysAgo = Math.floor(random() ** 1.5 * 70)
    const submittedAt = new Date(Date.now() - daysAgo * 86400000)
    const conditionCount = random() > 0.7 ? 1 : 0
    const conditions = []
    while (conditions.length < conditionCount) {
      const condition = pick(CONDITIONS)
      if (!conditions.includes(condition)) conditions.push(condition)
    }
    const familyCount = random() > 0.85 ? 1 : 0
    const family = []
    while (family.length < familyCount) {
      const item = pick(FAMILY_HISTORY)
      if (!family.includes(item)) family.push(item)
    }
    const currentWeight = 180 + Math.floor(random() * 120)
    const percent = pick(GOAL_PERCENTS)
    const firstName = pick(FIRST_NAMES)
    const lastName = pick(LAST_NAMES)

    records.push({
      id: `seed-${index + 1}`,
      submittedAt: submittedAt.toISOString(),
      demographics: {
        firstName,
        lastName,
        dateOfBirth: `19${60 + Math.floor(random() * 40)}-0${1 + Math.floor(random() * 9)}-1${Math.floor(random() * 9)}`,
        sexAssignedAtBirth: random() > 0.55 ? "Female" : "Male",
        phone: "",
        email: `${firstName}.${lastName}@example.com`.toLowerCase(),
        address: { line1: "", city: "Tampa", state: pick(STATES), postalCode: "" },
      },
      insurance: { provider: "", memberId: "", groupNumber: "", policyholderName: "" },
      vitals: {
        heightFeet: String(5 + Math.floor(random() * 2)),
        heightInches: String(Math.floor(random() * 12)),
        currentWeightLb: String(currentWeight),
        goalWeightLb: String(Math.round(currentWeight * (1 - percent / 100))),
        highestAdultWeightLb: String(currentWeight + Math.floor(random() * 25)),
        weightLossGoalRange: `Lose ${percent}% of my weight`,
      },
      medicalHistory: {
        conditions: conditions.length ? conditions : ["None of the above"],
        medications: "",
        allergies: "",
        surgeries: "",
        priorWeightLossTreatment: "",
        medicationInterest: pick(["discuss", "unsure", "no"]),
      },
      familyHistory: { conditions: family.length ? family : ["None of the above"], notes: "" },
      // Questions the intake no longer asks are sent empty (2026-11-26).
      socialHistory: { tobacco: "", alcohol: "", exerciseFrequency: "" },
      nutrition: { waterIntake: "", estimatedDailyCalories: "", estimatedDailyCaloriesRange: "", mealsPerDay: "", dietNotes: "" },
      visit: {
        membershipPlan: pick(["Core", "Core", "Core Complete"]),
        reason: "",
        preferredDate: "",
        preferredTime: "",
        notes: "",
        source: pick(["", "", "ig", "fb", "google"]),
      },
      consent: {
        telehealth: true,
        hipaaAcknowledged: true,
        insuranceBilling: random() > 0.35,
        signature: `${firstName} ${lastName}`,
        signedOn: submittedAt.toISOString().slice(0, 10),
      },
    })
  }

  return records.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
}

// Eight admitted, so demo mode has patient charts (seedCharts.js) to show.
// The sixth has no email, so the chart's "No email on this intake" shows too;
// the seventh was just admitted and hasn't paid; the eighth just paid.
export const seedRecords = buildSeedRecords(48).map((record, index) =>
  index % 8 !== 1 && index !== 45 && index !== 46
    ? record
    : { ...record, status: "admitted", ...(index === 41 && { demographics: { ...record.demographics, email: "" } }) },
)
