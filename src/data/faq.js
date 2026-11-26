import { PRICES_ANNOUNCED, tiers } from "./pricingTiers"

const priceList = tiers.map((tier) => `${tier.name} at $${tier.price} per month`).join(", ")

// Answers are plain strings so the same source feeds the FAQ page, its FAQPage
// JSON-LD and llms-full.txt (scripts/prerender.mjs): structured data that
// drifts from the visible copy is a search penalty, not just untidy.
export const faqGroups = [
  {
    title: "Getting started",
    items: [
      {
        q: "What is CorePhia, exactly?",
        a: "CorePhia is a physician-built weight loss program based in Tampa, Florida. It combines three things: dietitian services built around what you actually eat, an exercise prescription matched to your fitness level, and weight loss medication if a licensed provider prescribes it. You are enrolling in a program, not buying a medication.",
      },
      {
        q: "How do I get started?",
        a: "Start with the patient intake form. It asks for your health history, your current medications and allergies, what a normal day of eating and movement looks like for you, and what you have already tried. Once you submit it, a member of our care team reaches out to arrange your first visit, and your provider reviews your answers before you meet.",
      },
      {
        q: "Who qualifies for the program?",
        a: "Eligibility is a clinical decision rather than a checkbox. A licensed provider reviews your intake, your medical history and your goals, then recommends a plan, including whether medication is appropriate for you. Some patients are a better fit for nutrition and exercise support on its own. The program is for adults, so you must be 18 or older to join.",
      },
    ],
  },
  {
    title: "The program",
    items: [
      {
        q: "Is medication included in the price?",
        a: "What you pay for is the program. Medication is one part of that program, and it is prescribed only if a licensed provider decides it is right for you. It is never promised in advance, and it is never the whole plan. CorePhia is not a medication storefront.",
      },
      {
        q: "Do I have to take medication to join?",
        a: "No. The program is built on dietitian services and a structured exercise prescription, and those stand on their own. Medication is added only if your provider judges it appropriate for your situation.",
      },
      {
        q: "What do the nutrition and exercise parts actually involve?",
        a: "A licensed provider documents what they're recommending for you and builds your plan around what you actually eat, rather than handing you a template. Your exercise plan is prescribed the way medication is: matched to your current fitness level, your goals, and what you can realistically sustain, and it progresses as you do.",
      },
      {
        q: "How quickly will I see results?",
        a: "That varies genuinely from person to person, and it depends on your starting point, your health history and which parts of the plan fit your life. CorePhia is built for sustainable change rather than a fast number, so your provider tracks your progress at regular follow-ups and adjusts the plan instead of promising a timeline up front.",
      },
    ],
  },
  {
    title: "Safety and privacy",
    items: [
      {
        q: "Is this safe?",
        a: "Your care is delivered by licensed providers who review your complete history (your conditions, current medications, allergies and family history) before recommending anything. You are then seen at regular follow-ups, so your plan is monitored and adjusted rather than left to run on its own.",
      },
      {
        q: "Who will I be working with?",
        a: "A licensed provider oversees your medical care and a registered dietitian handles the nutrition side. Your provider is board certified in internal medicine and follows your care from your first review.",
      },
      {
        q: "What if I have an urgent problem or a side effect?",
        a: "If you think it is an emergency, call 911 or go to the nearest emergency room. If it is not an emergency but can't wait until working hours, go to an urgent care clinic. For anything else, call us or send a message in your patient portal. We read portal messages during working hours.",
      },
      {
        q: "What happens to the health information I submit?",
        a: "Your intake is collected so that your care team can review your health and treat you. Only staff who need your records for your care can open them. We do not sell your information or use it for advertising, and notification emails never contain health details. Our privacy policy and notice of privacy practices, linked at the bottom of every page, explain exactly what we collect, who sees it, and your rights to a copy of your records.",
      },
    ],
  },
  {
    title: "Cost and coverage",
    items: [
      {
        q: "How much does the program cost?",
        a: PRICES_ANNOUNCED
          ? `Membership is billed monthly, with a tier for the level of support you want: ${priceList}. Each tier lists exactly what it includes on our membership page.`
          : "Membership is billed monthly, with a tier for the level of support you want. Each tier lists exactly what it includes on our membership page, and prices are coming soon.",
      },
      {
        // Cash only (client decision 2026-09-29), worded to match the program
        // pages. TODO: HSA and FSA cards are still unconfirmed, so they aren't mentioned.
        q: "Do you accept insurance?",
        a: "No. CorePhia is cash pay, so there are no insurance approvals or claims standing between you and your care. Membership is billed monthly, and what each tier includes is listed on our membership page.",
      },
      {
        q: "How do I pay?",
        a: "You choose your plan at the end of the intake form. Once you send the form, we take you to our secure sign-up page, where you add a card. You aren't charged then: billing starts only once our provider accepts you and we activate your membership. After that it's billed monthly and renews automatically until you cancel. To cancel, call or email us.",
      },
      {
        // Florida only for now (Louie, 2026-10-13). Add states here, in the Terms
        // and in areaServed (index.html, ProgramPage.jsx) as licenses are added.
        q: "Where do you operate?",
        a: "CorePhia is based in Tampa, Florida, and right now we can only care for patients located in Florida, where our provider is licensed. If you live in another state, contact us and we will let you know when that changes.",
      },
    ],
  },
]
