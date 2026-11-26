// The public contact phone, in one place for the Contact page, the footer,
// the portal, and the intake's help line. Toll-free line, Louie 2026-11-04.
export const SUPPORT_PHONE = "+1 (866) 849-2673"

// tel: link for the support phone.
export const SUPPORT_PHONE_HREF = `tel:${SUPPORT_PHONE.replace(/\D/g, "")}`

// Tampa, Florida is the final address (no street address), so the map shows the city.
export const LOCATION = "Tampa, Florida"
// Elation's patient portal (Patient Passport) login address, from Dr. Antonious.
// Empty hides the header and menu link until it is known.
export const PATIENT_PORTAL_URL = ""

// The Google review link ("Ask for reviews" in the Business Profile, a g.page/r/... address).
// Empty hides "Leave us a review" in the footer until the profile is back.
export const REVIEW_URL = ""

export const LOCATION_MAP_URL = "https://www.google.com/maps/search/?api=1&query=Tampa,+Florida"
