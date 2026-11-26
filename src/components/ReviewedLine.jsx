// The "medically reviewed" line on the program pages, the FAQ and the guides.
// The site does not name the provider (CLAUDE.md), so it names the credential.
// Only true once the provider has read the page: update the date when they
// review it again.
export const LAST_REVIEWED = "2026-11-16"

// `date`: a guide reviewed on its own day passes its reviewedOn (guides.js).
export default function ReviewedLine({ className = "", date = LAST_REVIEWED }) {
  const label = new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })
  return (
    <p className={`text-sm text-ink-950/70 ${className}`}>
      Medically reviewed by a board-certified physician. Last reviewed{" "}
      <time dateTime={date}>{label}</time>.
    </p>
  )
}
