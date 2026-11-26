// Black Friday offer (Louie, 2026-11-26): 24 hours, Core 15% off, Core Complete
// 25% off, shown on /membership (banner and plan cards) and in the intake's
// plan step. Black Friday only: the regular prices and sign-up links in
// pricingTiers.js don't change, and everything here switches off by itself at
// OFFER_ENDS. Each plan's discount is its own Elation sign-up page (enrollUrl);
// while the offer runs, every form sent goes there instead of the regular one.
// price is what the Elation page charges (checked 2026-11-26), not worked out
// from percent: Elation rounds to .99. Change both together.
export const OFFER = {
  Core: {
    percent: 15,
    price: "254.99",
    enrollUrl: "https://app.elationemr.com/membership/1449583043739652/1465232334455235/",
  },
  "Core Complete": {
    percent: 25,
    price: "261.99",
    enrollUrl: "https://app.elationemr.com/membership/1449583043739652/1465232493707715/",
  },
}
export const MAX_PERCENT = Math.max(...Object.values(OFFER).map((o) => o.percent))
export const OFFER_ENDS = new Date("2026-11-28T00:00:00-05:00") // midnight Tampa time, end of Fri Nov 27
// Tags the intake opened from the banner, so Applicants shows "Came from: blackfriday".
export const SOURCE = "blackfriday"

// Read once per page load (useState(offerIsLive)); the prerendered HTML is built
// before the end, so the browser's clock decides.
export const offerIsLive = () => Date.now() < OFFER_ENDS.getTime()

// The plan with its Black Friday price while the offer runs, else unchanged.
// The regular price becomes the crossed-out one.
export const offerTier = (tier, live) => {
  const offer = live && OFFER[tier.name]
  if (!offer) return tier
  return {
    ...tier,
    wasPrice: tier.price,
    price: offer.price,
    offerPercent: offer.percent, // PlanCard's two-line tag beside the price
    saveLabel: `Black Friday: ${offer.percent}% off your first month`, // the intake's plan step
  }
}

// The Black Friday sign-up for this plan, or "" (then the regular one is used).
// `live` is read once when the form opens, the same moment the plan step
// decides which prices to show, so the link always matches the price shown.
export const offerEnrollUrl = (plan, live) => (live && OFFER[plan]?.enrollUrl) || ""
