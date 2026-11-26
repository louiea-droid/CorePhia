// The intake's weight goal (Dr. Antonious, 2026-11-26): the patient picks a
// percentage of their weight to lose, or types a goal weight, and the form
// shows the goal weight that works out to. Checked by goalMath.check.js.
export const GOAL_PERCENTS = [10, 15, 20]

const positive = (value) => {
  const n = Number(value)
  return value !== "" && Number.isFinite(n) && n > 0 ? n : null
}

// Whole pounds, or null when there is nothing sensible to show: no current
// weight, "Not sure", or a typed goal that isn't below the current weight.
// goal is "pct-10" / "pct-15" / "pct-20", "exact" (EXACT in intakeScreens), or anything else.
export function goalWeightFor(currentLb, goal, exactGoalLb) {
  const current = positive(currentLb)
  if (!current) return null
  const percent = /^pct-(\d+)$/.exec(goal ?? "")?.[1]
  if (percent) return Math.round(current * (1 - Number(percent) / 100))
  if (goal === "exact") {
    const target = positive(exactGoalLb)
    return target && target < current ? Math.round(target) : null
  }
  return null
}
