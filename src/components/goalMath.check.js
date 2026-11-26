// node src/components/goalMath.check.js — the goal weight the intake works out.
import assert from "node:assert/strict"
import { GOAL_PERCENTS, goalWeightFor } from "./goalMath.js"

assert.deepEqual(GOAL_PERCENTS, [10, 15, 20])
assert.equal(goalWeightFor("300", "pct-10", ""), 270)
assert.equal(goalWeightFor("300", "pct-20", ""), 240)
assert.equal(goalWeightFor("212.5", "pct-15", ""), 181) // rounds to whole pounds
assert.equal(goalWeightFor("300", "exact", "250"), 250)
assert.equal(goalWeightFor("300", "exact", "320"), null) // a goal above current shows nothing
assert.equal(goalWeightFor("300", "exact", ""), null)
assert.equal(goalWeightFor("300", "Not sure, I just need to lose weight", ""), null)
assert.equal(goalWeightFor("", "pct-10", ""), null)
assert.equal(goalWeightFor("abc", "pct-10", ""), null)
assert.equal(goalWeightFor("0", "pct-10", ""), null)
assert.equal(goalWeightFor("-50", "pct-10", ""), null)
console.log("goalMath: ok")
