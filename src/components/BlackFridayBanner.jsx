import { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { MAX_PERCENT, OFFER, SOURCE, offerIsLive } from "../data/blackFriday"
import { tiers } from "../data/pricingTiers"

// Black Friday banner on /membership (Louie, 2026-11-26, mockup option A): pick a
// plan and its price drops from the regular one to the sale one, with a line
// struck through the old price. No countdown or end time (Louie). Gone after
// OFFER_ENDS. The animation only runs on a tap, never while rendering, so the
// prerendered HTML shows the final sale price.
const PLANS = tiers
  .filter((tier) => OFFER[tier.name])
  .map((tier) => ({ name: tier.name, was: Number(tier.price), now: Number(OFFER[tier.name].price), ...OFFER[tier.name] }))
const money = (n) => n.toFixed(2).replace(/\.00$/, "")
const DROP_MS = 700

// The announcement in the blue strip above the header (Louie, 2026-11-26; it
// started as a pill above the homepage headline): links to /membership, and
// isn't shown there. Clicking it is a view transition: the strip's message
// grows into the banner (both are .bf-morph, index.css) and the banner then
// drops the price once (state.fromPromo). Started by hand because Link's
// viewTransition prop needs a data router and the app uses BrowserRouter.
// Browsers without view transitions, reduced motion, and new-tab clicks just
// navigate. Renders nothing after OFFER_ENDS (Header then shows the plain strip).
// The view transition, so the banner starts its price drop only once the
// transition has finished (animation frames are held back while it plays).
let arrival = null

// Design: mockup option A (a ticket with the discount) with option C's light
// sweep (Louie, 2026-11-26; .bf-strip in index.css). `children` is the plain
// strip Header shows when there's no offer to announce. pb-4 is the part the
// header's rounded corners overlap, so it takes the strip's colour.
export function BlackFridayPromo({ children }) {
  const [live] = useState(offerIsLive)
  const navigate = useNavigate()
  const onMembership = useLocation().pathname.replace(/\/$/, "") === "/membership"
  if (!live || onMembership) return children

  const go = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    event.preventDefault()
    const transition = document.startViewTransition(() =>
      flushSync(() => navigate("/membership", { state: { fromPromo: true } })),
    )
    arrival = transition.finished.catch(() => {})
  }

  return (
    <div className="bf-strip relative overflow-hidden bg-linear-to-r from-ink-950 via-ink-900 to-ink-950 pb-4">
      <Link
        to="/membership"
        state={{ fromPromo: true }}
        onClick={go}
        className="group relative flex items-center justify-center px-4 py-2.5 text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
      >
        <span className="bf-morph flex items-center gap-2.5 sm:gap-3.5">
          {/* The ticket: notches are dots in the strip's colour on each side. */}
          <span className="relative flex items-baseline gap-1 rounded-md bg-accent px-3 pt-0.5 pb-1 text-ink-950 before:absolute before:top-1/2 before:-left-1.25 before:size-2.5 before:-translate-y-1/2 before:rounded-full before:bg-ink-950 after:absolute after:top-1/2 after:-right-1.25 after:size-2.5 after:-translate-y-1/2 after:rounded-full after:bg-ink-950">
            <span className="font-serif text-[22px] leading-none font-semibold">{MAX_PERCENT}%</span>
            <span className="text-[11px] font-semibold">off</span>
          </span>
          <span className="text-[13px] leading-tight font-medium sm:text-[15px]">
            Black Friday<span className="hidden sm:inline">:</span>{" "}
            <span className="block font-semibold text-accent sm:inline">
              <span className="hidden sm:inline">up to {MAX_PERCENT}% off your first month</span>
              <span className="sm:hidden">Your first month</span>
            </span>
          </span>
          <span className="border-b border-current pb-px text-[13px] font-semibold whitespace-nowrap text-accent transition-colors duration-200 group-hover:text-white sm:text-sm">
            See plans
          </span>
        </span>
      </Link>
    </div>
  )
}

export default function BlackFridayBanner() {
  const [live] = useState(offerIsLive)
  const [plan, setPlan] = useState(PLANS.at(-1))
  const [shown, setShown] = useState(plan.now)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const pick = (next) => {
    setPlan(next)
    cancelAnimationFrame(frame.current)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(next.now)
    let start
    const tick = (t) => {
      start ??= t
      const k = Math.min(1, (t - start) / DROP_MS)
      setShown(next.was + (next.now - next.was) * (1 - (1 - k) ** 3))
      if (k < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  // Arriving from the homepage pill: play the price drop once, after the
  // pill-to-banner transition has finished.
  const fromPromo = useLocation().state?.fromPromo
  useEffect(() => {
    if (!fromPromo || !live) return
    let timer
    let cancelled = false
    Promise.resolve(arrival).then(() => {
      if (!cancelled) timer = setTimeout(() => pick(PLANS.at(-1)), 150)
    })
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per arrival
  }, [fromPromo])

  if (!live) return null

  return (
    <aside aria-label="Black Friday offer" className="bf-morph bg-ink-950 text-white">
      <div className="mx-auto grid max-w-5xl items-center gap-x-8 gap-y-3.5 px-4 py-4 sm:gap-y-5 sm:px-6 sm:py-6 lg:grid-cols-[minmax(0,1fr)_auto_19rem]">
        <div>
          <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-ink-950 sm:px-3 sm:py-1 sm:text-sm">
            Black Friday
          </span>
          <h2 className="mt-2 font-serif text-xl text-balance sm:mt-2.5 sm:text-2xl">Up to {MAX_PERCENT}% off your first month</h2>
        </div>

        <div>
          <div role="group" aria-label="Plan" className="flex rounded-full border border-white/15 bg-white/8 p-1">
            {PLANS.map((option) => (
              <button
                key={option.name}
                type="button"
                aria-pressed={option.name === plan.name}
                onClick={() => pick(option)}
                className="flex-1 cursor-pointer rounded-full px-2.5 py-2 text-xs font-semibold whitespace-nowrap text-paper-200 transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white aria-pressed:bg-white aria-pressed:text-ink-950 sm:px-4 sm:py-2.5 sm:text-sm"
              >
                {option.name} · {option.percent}% off
              </button>
            ))}
          </div>
          <p className="mt-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1 sm:mt-3 sm:gap-x-3.5">
            {/* Announced when the plan switch changes the price. */}
            <span className="sr-only" aria-live="polite">
              {plan.name}: ${money(plan.now)} for your first month instead of ${plan.was}. You save ${money(plan.was - plan.now)}.
            </span>
            <span aria-hidden="true" className="relative font-serif text-xl text-paper-200/70 sm:text-2xl">
              ${plan.was}
              {/* Keyed on the plan so the strike draws again on each pick. */}
              <span key={plan.name} className="bf-strike absolute top-[52%] left-[-4%] h-0.5 w-[108%] -rotate-8 bg-accent" />
            </span>
            <span aria-hidden="true" className="whitespace-nowrap">
              <span className="font-serif text-4xl leading-none tabular-nums sm:text-5xl">
                <sup className="relative top-[0.3em] mr-0.5 align-top text-[0.45em]">$</sup>
                {shown.toFixed(2)}
              </span>            </span>
          </p>
          <p aria-hidden="true" className="mt-1 text-[13px] font-semibold text-accent sm:mt-1.5 sm:text-sm">
            You save ${money(plan.was - plan.now)}.
          </p>
        </div>

        <Link
          to={`/intake?plan=${encodeURIComponent(plan.name)}&src=${SOURCE}`}
          className="justify-self-start rounded-full bg-white px-5 py-2.5 text-sm font-semibold whitespace-nowrap sm:px-6 sm:py-3.5 sm:text-base lg:justify-self-end text-ink-950 transition-colors hover:bg-paper-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Get started
        </Link>
      </div>
    </aside>
  )
}
