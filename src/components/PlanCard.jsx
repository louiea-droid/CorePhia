import { PRICES_ANNOUNCED } from "../data/pricingTiers"
import { BadgeCheckIcon } from "./icons"

// One membership plan: icon, name, tagline, description, price, features.
// Used on /membership (PricingSection) and in the portal's plan choice, which
// passes its own card classes, a `tag` under the description and a button as
// children.
export default function PlanCard({ tier, className, tag, children }) {
  return (
    <article className={className}>
      <header>
        <span className="flex size-11 items-center justify-center rounded-2xl bg-accent/12 text-accent-dark">
          <tier.icon className="size-5" />
        </span>
        <h2 className="mt-5 font-serif text-2xl text-ink-950">{tier.name}</h2>
        <p className="mt-1 text-sm font-medium text-accent-dark">{tier.tagline}</p>
        <p className="mt-3 text-sm leading-relaxed text-ink-950/70">{tier.description}</p>
        {tag}
      </header>

      <div className="border-y border-ink-950/10 py-5">
        {PRICES_ANNOUNCED && tier.offerPercent ? (
          // Black Friday (data/blackFriday.js, Louie 2026-11-26): the tag sits
          // right of the price in two short lines. The sale is for the first
          // month only (Louie, 2026-11-26), so the regular price follows it.
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="min-w-0">
              <p className="font-serif text-[2rem] whitespace-nowrap text-ink-950 sm:text-4xl">
                <span className="sr-only">Was ${tier.wasPrice}, now </span>
                <s aria-hidden="true" className="mr-2 text-xl text-ink-950/50 decoration-[1.5px] sm:mr-2.5 sm:text-2xl">
                  ${tier.wasPrice}
                </s>
                <span className="align-top text-xl">$</span>
                {tier.price}
              </p>
              <p className="mt-1 text-sm font-medium text-ink-950/60">
                first month, then ${tier.wasPrice} a month
              </p>
            </div>
            <p className="shrink-0 rounded-2xl bg-accent/12 px-3 py-1.5 text-sm leading-tight font-semibold text-accent-dark">
              Black Friday
              <br />
              {tier.offerPercent}% off
            </p>
          </div>
        ) : PRICES_ANNOUNCED ? (
          // The regular price, plain (Dr. Antonious, 2026-11-26: no crossed-out
          // former price; the only promotion is a sale like Black Friday).
          <p className="font-serif text-4xl text-ink-950">
            <span className="align-top text-xl">$</span>
            {tier.price}
            <span className="ml-1 font-sans text-sm font-medium text-ink-950/60">per month</span>
          </p>
        ) : (
          <p className="inline-flex items-center gap-2 rounded-full bg-accent/12 px-3.5 py-1.5 text-sm font-semibold text-accent-dark">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent-dark" />
            Pricing coming soon
          </p>
        )}
      </div>

      <ul className="space-y-3">
        {tier.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-sm text-ink-950/75">
            <BadgeCheckIcon className="mt-0.5 size-5 shrink-0 text-accent-dark" />
            {feature}
          </li>
        ))}
      </ul>

      {children}
    </article>
  )
}
