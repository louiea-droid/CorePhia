# Intake Rework and Black Friday Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the Black Friday sale on the live site today, then cut the patient intake from 22 screens to about 9, as Dr. Antonious asked on the 2026-11-26 call.

**Architecture:** Two parts. Part 1 deploys the Black Friday work already built (on `elation-emr`, uncommitted, and in the `D:\COREPHIA\corephia-bf` worktree) from a fresh branch based on the code that is live, so nothing unapproved ships with it. Part 2 reworks the intake on `elation-emr`. The saved record keeps its current shape: removed questions are sent as empty strings. So `firestore.rules`, the rules tests and the Elation mapping stay as they are, and old drafts and old applicants still load.

**Tech Stack:** React 19, Vite 8, Tailwind v4, react-router-dom v7 (`BrowserRouter`), Firestore rules, Firebase Hosting. Self-checks are plain `node` scripts with `node:assert` run by `npm run check`.

**Spec:** the call transcript `Recording 2026-11-26 122816.pdf` (Louie and Dr. Antonious) and the analysis of it in this conversation. Decisions still open are listed below with a default; tasks that depend on one say so.

## Global Constraints

- The site is a program, never a storefront. Medication is only ever "when clinically appropriate". No medication names anywhere in the intake.
- Visitor-facing copy: "form", not "intake". "Get started" for buttons that open the form. No em dashes. As few words as possible on intake screens (Louie).
- Brand spelling "CorePhia". Florida only. Cash pay.
- Hover changes colour only, never movement.
- Intake fields keep `maxLength` equal to the rules' caps (free text 2000, picked answers 100) and `pattern={NOT_BLANK}` on required text.
- Every `Select` and `DatePicker` gets an `ariaLabel`.
- A new screen must appear in `REVIEW_SECTIONS` to get a progress-bar section, and sections must stay contiguous in `SCREENS`.
- Change the system, change the privacy policy (`Legal.jsx`) and CLAUDE.md in the same task.
- Show Louie a rendered mockup before building new screens (Task 4).

## Decisions (Louie, 2026-11-26)

| # | Question | Default |
|---|---|---|
| D1 | Alcohol question: remove? | **Remove** (decided) |
| D2 | Medullary thyroid cancer and MEN 2: personal list, family list, or both? | **Both** (decided) |
| D3 | Weight goal buttons, so a goal weight can be worked out | **Percentages** (decided): Lose 10% / 15% / 20% of my weight, "I have a goal weight in mind", "Not sure" |
| D4 | "Tried a program before?" and "Typical day of eating": keep? | **Remove both** (decided) |
| D5 | First-visit screen: remove all of it or only the focus question? | **Remove the whole screen** (decided) |
| D6 | Encouragement | **Own screens, option A** (decided): three interactive screens (goal path, care team, progress ring), each with its own entrance transition. Mockup: https://claude.ai/artifact/MqvFuRz1tQ2MGTZuuu3488. Dr. Antonious approves the wording. |
| D7 | Black Friday: does the sale price apply every month? ("You keep $… every month") | Unconfirmed: ask before deploying |
| D8 | "Once they type in the promo code, it pops up": anything needed on the site? | No: the sale links go straight to the discounted price |

## Review Focus

- A patient who reloads mid-form after the update lands on a screen that no longer exists: they should restart at the first screen with their kept answers, not see a blank screen. (`readDraft` already falls back; Task 11 checks it.)
- A current weight typed with a decimal or a very low number (90 lb) with a percentage goal: the worked-out goal weight is a whole number above 0, and the screen never shows "NaN" or a negative number. (Task 5 check.)
- "Not sure" as the goal: no goal-weight line is shown, and the record saves `goalWeightLb: ""`. (Task 5 check.)
- Ticking "None of the above" together with a condition: same behaviour as today's lists (the existing CheckCards rule). Check it still holds with the new lists. (Task 7.)
- The sale ends at 11:59 PM ET Friday while someone is mid-form: the plan step and sign-up link fall back to regular prices on the next page load; a tab already open keeps the sale price until it reloads. Acceptable, and stated in `blackFriday.js`.

---

## Part 1: Black Friday (today)

### Task 1: Remove the crossed-out old prices for good

Dr. Antonious: $299 and $349 must read as the regular prices, with Black Friday as the only promotion. Today the cards cross out $349 / $399 with "Save $50 a month" whenever the sale is off.

**Files:**
- Modify: `src/data/pricingTiers.js` (delete both `wasPrice` lines and the comment about them)
- Modify: `src/components/PlanCard.jsx` (the non-sale branch: drop the crossed-out price and the "Save" tag; keep the plain price line)
- Modify: `CLAUDE.md` (Membership section: remove the "Promo display" paragraph)

- [ ] **Step 1:** Delete `wasPrice` from both tiers. Simplify PlanCard's regular branch to the price and "per month" only. The Black Friday branch (`tier.offerPercent`) is unchanged; `offerTier()` still sets `wasPrice` to the regular price while the sale runs.
- [ ] **Step 2:** Verify with the sale switched off for the check: temporarily set `OFFER_ENDS` to a past date, `npm run build`, then check `dist/membership.html` has no `<s` element and no "Save $". Restore `OFFER_ENDS`.
- [ ] **Step 3:** `npm run lint`, `npm run check`, `npm run build`: 0 issues, all checks ok.
- [ ] **Step 4:** Commit on `elation-emr` together with the Black Friday work so far: `git add` the Black Friday files only (`src/data/blackFriday.js`, `src/components/BlackFridayBanner.jsx`, `PlanCard.jsx`, `PricingSection.jsx`, `intakeScreens.jsx` plan-step hunk, `PatientIntakeForm.jsx` enroll hunk, `Hero.jsx`, `Membership.jsx`, `index.css`, `pricingTiers.js`, `CLAUDE.md`), leaving the uncommitted intake removals for Part 2. Message: `feat(membership): Black Friday sale on Membership and the homepage; drop the old crossed-out prices`.

### Task 2: Deploy the sale from the live code

The live build is roughly `elation-emr` at `4929a35` without the promo pricing (memory: deploy-status). `4929a35` has no checkpoints and no `?src=` reading, so the `src=blackfriday` link is harmlessly ignored and the live rules (no `visit.source`) still accept every form.

**Files:** none new; a worktree branch `deploy/black-friday` from `4929a35`.

- [ ] **Step 1:** Confirm D7 with Louie (and Dr. Antonious if needed). If "first month only", change the banner line in `BlackFridayBanner.jsx` from "You keep $… every month" to "You keep $… on your first month" before going on.
- [ ] **Step 2:** `git worktree add ../corephia-deploy -b deploy/black-friday 4929a35`, link `node_modules` (a `New-Item -ItemType Junction`), copy `.env.local`.
- [ ] **Step 3:** Cherry-pick the Task 1 commit. Resolve conflicts in favour of the sale code. Expected conflicts: `PlanCard.jsx` and `pricingTiers.js`, where `4929a35` already has `wasPrice`; the result must have none. `Membership.jsx` at `4929a35` has no QuickAnswers, so keep it out.
- [ ] **Step 4:** Check the base matches live before deploying: the built `dist/assets/*.js` contains "1:1 exercise plans" and "Send my form", and contains neither "checkpoint-goal" nor "Came from".
- [ ] **Step 5:** `npm run lint`, `npm run check`, `npm run build`. Then `firebase emulators:start --only hosting` and, in a browser at 375px and 1280px: homepage pill, pill transition to /membership, banner switch, plan cards, and the plan step's sale prices on `/intake?plan=Core&src=blackfriday`.
- [ ] **Step 6:** After Louie says go: `firebase deploy --only hosting` from the worktree. Then check `https://corephia.com/membership` shows the banner and $254.99 / $261.99, and run `npm run indexnow`.
- [ ] **Step 7:** Update memory `deploy-status` and CLAUDE.md "Last deploy" with the branch and commit.

### Task 3 (Saturday): Take the sale down

- [ ] **Step 1:** After 11:59 PM ET Friday the site hides everything by itself. Remove the code once Louie confirms: delete `src/data/blackFriday.js` and `BlackFridayBanner.jsx`, the `.bf-strike` and `.bf-morph` CSS, the `offerTier` and `offerEnrollUrl` calls (PricingSection, intakeScreens PlanCards, PatientIntakeForm), PlanCard's `offerPercent` branch, the pill in `Hero.jsx` and the banner in `Membership.jsx`. Lint, build, commit, and deploy with the next release.
- [ ] **Step 2:** Remove the `D:\COREPHIA\corephia-bf` and `D:\COREPHIA\corephia-deploy` worktrees (`git worktree remove`).

---

## Part 2: Intake rework (on `elation-emr`)

### Task 4: Mockup for approval

- [ ] **Step 1:** Publish an artifact with the three new screens at phone width: the merged weight screen (with the worked-out goal weight), the conditions list, and "Create your personal profile". Also the encouragement lines (D6) and the full 9-screen list.
- [ ] **Step 2:** Louie (and Dr. Antonious) approve, or settle D1 to D6. Update this plan's defaults with their answers before Task 5.

### Task 5: Goal-weight maths

**Files:**
- Create: `src/components/goalMath.js`
- Create: `src/components/goalMath.check.js`
- Modify: `package.json` (`check` script: append `&& node src/components/goalMath.check.js`)

**Interfaces:**
- Produces: `GOAL_PERCENTS = [10, 15, 20]`; `goalWeightFor(currentLb: string|number, goal: string, exactGoalLb: string|number) => number | null`. `goal` is `"pct-10"`, `"pct-15"`, `"pct-20"`, `EXACT` (`"exact"`, from intakeScreens) or anything else ("Not sure"). Returns whole pounds, or `null` when there is nothing to show.

- [ ] **Step 1: Write the failing check** in `goalMath.check.js`:

```js
import assert from "node:assert/strict"
import { goalWeightFor } from "./goalMath.js"

assert.equal(goalWeightFor("300", "pct-10", ""), 270)
assert.equal(goalWeightFor("300", "pct-20", ""), 240)
assert.equal(goalWeightFor("212.5", "pct-15", ""), 181) // rounds to whole pounds
assert.equal(goalWeightFor("300", "exact", "250"), 250)
assert.equal(goalWeightFor("300", "exact", "320"), null) // a goal above current shows nothing
assert.equal(goalWeightFor("300", "Not sure", ""), null)
assert.equal(goalWeightFor("", "pct-10", ""), null)
assert.equal(goalWeightFor("abc", "pct-10", ""), null)
assert.equal(goalWeightFor("0", "pct-10", ""), null)
console.log("goalMath: ok")
```

- [ ] **Step 2:** `node src/components/goalMath.check.js`: fails (module not found).
- [ ] **Step 3:** Implement `goalWeightFor` in `goalMath.js` (`Math.round(current * (1 - pct / 100))`; `null` for anything that isn't a positive number or a goal below current).
- [ ] **Step 4:** `node src/components/goalMath.check.js` prints `goalMath: ok`.
- [ ] **Step 5:** Commit: `feat(intake): goal weight worked out from the goal`.

### Task 6: One weight screen

**Files:**
- Modify: `src/components/intakeScreens.jsx` (`WEIGHT_LOSS_GOAL`, the `goal-weight` screen, delete the `height` and `highest-weight` screens, `REVIEW_SECTIONS` "Your goal" rows now point at `["goal-weight"]`, `GoalCard` or its replacement)
- Modify: `src/components/PatientIntakeForm.jsx` (`buildIntakeRecord` `vitals`)

**Interfaces:**
- Consumes: `goalWeightFor`, `GOAL_PERCENTS` (Task 5).
- Produces: the answer names stay `weightLossGoal`, `currentWeight`, `goalWeight`, `heightFeet`, `heightInches`, `highestWeight`, so the review, the edit dialog and the record keep working.

- [ ] **Step 1:** `WEIGHT_LOSS_GOAL` (D3): `{ value: "pct-10", label: "Lose 10% of my weight" }`, the same for 15 and 20, `{ value: EXACT, label: "I have a goal weight in mind" }`, `"Not sure, I just need to lose weight"`.
- [ ] **Step 2:** The `goal-weight` screen keeps its build-up (goal, then current weight), then shows, in order:
  - "Your goal weight: {n} lbs" (an `aria-live="polite"` line from `goalWeightFor`; for EXACT the typed goal box stays as today);
  - height (feet and inches, side by side);
  - highest adult weight.

  `ready`: goal, current weight, height feet and highest weight filled (and the goal weight when EXACT). Keep `BmiReadout` under height.
- [ ] **Step 3:** `buildIntakeRecord`: `goalWeightLb` is the typed goal for EXACT, else `String(goalWeightFor(...) ?? "")`. `weightLossGoalRange` saves the chosen label (not the `pct-` value), "" for EXACT.
- [ ] **Step 4:** `npm run lint`; open `/intake` at 375px in a browser; 300 lb and "Lose 10%" shows "Your goal weight: 270 lbs"; Continue stays disabled until height and highest weight are in.
- [ ] **Step 5:** Commit: `feat(intake): one weight screen with the goal weight worked out`.

### Task 7: Health questions

**Files:**
- Modify: `src/components/intakeScreens.jsx`

- [ ] **Step 1:** `CONDITIONS` = Medullary thyroid cancer, Multiple endocrine neoplasia type 2 (MEN 2), Vision problems, Gastroparesis, Chronic pancreatitis, None of the above. `FAMILY_HISTORY` (D2) = Medullary thyroid cancer, Multiple endocrine neoplasia type 2 (MEN 2), None of the above. Keep the family "who was affected" box.
- [ ] **Step 2:** `medication-interest` question becomes "Are you interested in weight loss medication?" (same answers and hint).
- [ ] **Step 3:** Delete the screens `has-medications`, `medications`, `surgeries`, `prior-treatment` (D4), `alcohol` (D1), `exercise`, `eating` (D4), and their review rows and option constants. Keep `has-allergies` and `allergies`.
- [ ] **Step 4:** In a browser: tick "None of the above" with a condition and confirm the existing rule still applies.
- [ ] **Step 5:** Commit: `feat(intake): health questions cut to the ones the provider needs`.

### Task 8: Personal profile on one page, no visit screen

**Files:**
- Modify: `src/components/intakeScreens.jsx`

- [ ] **Step 1:** Merge `about-you` and `contact` into one screen `profile`, question "Create your personal profile.": first and last name, date of birth, sex, phone, email, then street address, ZIP, city, state (ZIP still fills city and state). One `REVIEW_SECTIONS` section "About you" with every row pointing at `["profile"]`.
- [ ] **Step 2:** Delete the `visit` screen (D5) with `FOCUS_OPTIONS` and `PREFERRED_TIMES`. The review's last section becomes "Plan" with only the plan row.
- [ ] **Step 3:** Commit: `feat(intake): personal details on one page, first-visit screen removed`.

### Task 9: Encouragement lines (D6)

**Files:**
- Modify: `src/components/intakeScreens.jsx` (delete `checkpoint-goal`, `checkpoint-health`, `GoalCard`, `CareTeam`, `CHECKLIST`, `SectionChecklist`, and their `SECTION_BY_SCREEN` entries; add `cheer` to screens)
- Modify: `src/components/PatientIntakeForm.jsx` (show the previous screen's `cheer` above the current question)

**Interfaces:**
- Produces: optional screen field `cheer: string | (answers) => string`, shown once, on the screen that follows, after the patient moves forward (not on Back, not on the first screen).

- [ ] **Step 1:** Draft lines, to be approved by Dr. Antonious:

  | After | Line |
  |---|---|
  | goal-weight | "Great goal." ("You're in the right place." for Not sure) |
  | medication-interest | "Thanks. A few health questions next." |
  | family-history | "Great job. Almost there." |
  | profile | "Last step: choose your plan." |

- [ ] **Step 2:** Render the line as a small pale-blue tag above the question, fading in (colour and opacity only, no movement; `prefers-reduced-motion` shows it without the fade).
- [ ] **Step 3:** In a browser: the line appears going forward, not after Back; screen readers get it as part of the question (`aria-live` not needed, since it renders with the new screen).
- [ ] **Step 4:** Commit: `feat(intake): short encouragement lines between questions`.

### Task 10: Admin, policy, copy and records

**Files:**
- Modify: `src/admin/applicants/ApplicantModal.jsx` (show a retired field only when it has a value: tobacco, alcohol, exercise, water, calories, meals, medications, surgeries, prior treatment, diet notes, reason, preferred date and time, visit notes)
- Modify: `src/admin/dashboard/Dashboard.jsx` and `src/admin/analytics/analytics.js` (remove the Tobacco, Exercise, Meals and Reason cards and their tallies)
- Modify: `src/admin/lib/seedRecords.js` (demo records with the new conditions lists and empty retired fields)
- Modify: `src/pages/Legal.jsx:37` (the intake list: name, date of birth, sex, phone, email, address; height, current, goal and highest weight; the listed conditions; allergies; family history of the listed conditions; interest in medication; the plan; the ad tag; consents and signature)
- Modify: `src/data/faq.js:18`, `src/pages/About.jsx:143`, `src/data/guides.js:28,84,147,226` (describe the shorter form: goals, weight, a few health questions, allergies, family history, contact details; drop "medications", "eating and movement", "what you have already tried")
- Modify: `CLAUDE.md` (intake notes: the new screen list, removed fields sent empty, no checkpoints)

- [ ] **Step 1:** Make the edits. The guides were medically reviewed: list the changed sentences for Dr. Antonious, and don't move `LAST_REVIEWED` until he has read them.
- [ ] **Step 2:** `npm run lint`, `npm run check`, `npm run build`, `npm run test:rules` (all pass with no rules change: the record shape is the same).
- [ ] **Step 3:** Admin demo check (`/admin?demoRole=superAdmin` on a node-started server with empty Firebase env): an old seeded record still shows its old answers; a new one shows no empty retired rows; the Dashboard has no empty cards.
- [ ] **Step 4:** Commit: `chore(intake): admin, privacy policy and site copy follow the shorter form`.

### Task 11: Whole-form check and deploy

- [ ] **Step 1:** Fill the whole form at 375px and 1280px against the Firestore emulator: 9 screens (8 when there are no allergies), every review Edit opens the right screen, the record written matches the rules (the send succeeds), and the sign-up link opens.
- [ ] **Step 2:** A reload on a removed screen id (put an old draft with `currentId: "surgeries"` in sessionStorage) restarts at the first screen with the kept answers.
- [ ] **Step 3:** Ask Louie for go. Deploy hosting and rules together from `elation-emr` (the rules already carry the `?src=` change, which isn't live yet). Then `npm run indexnow`, and update memory and CLAUDE.md with what is live.
