import { Link } from "react-router-dom"
import { faqGroups } from "../data/faq"
import { ChevronRightIcon } from "./icons"
import Reveal from "./Reveal"

export function FaqItem({ question, answer }) {
  return (
    <details className="group border-b border-ink-950/10 last:border-b-0">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-5 py-5 text-left font-medium text-ink-950 transition-colors duration-200 ease-out-smooth hover:text-accent-dark [&::-webkit-details-marker]:hidden">
        {question}
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-ink-950/15 text-ink-950/50 transition-[transform,color,border-color] duration-300 ease-out-smooth group-open:rotate-90 group-open:border-accent-dark/40 group-open:text-accent-dark">
          <ChevronRightIcon className="size-4" />
        </span>
      </summary>
      <p className="pr-12 pb-5 leading-relaxed text-ink-950/70">{answer}</p>
    </details>
  )
}

const allItems = faqGroups.flatMap((group) => group.items)

// A few FAQ answers on another page (home, membership), so answer engines find
// them where people land. Same text as /faq, picked by question. No FAQPage
// markup here: Google asks for repeated FAQs to be marked up once, on /faq.
export default function QuickAnswers({ id, heading, questions }) {
  const items = questions.map((q) => {
    const item = allItems.find((entry) => entry.q === q)
    if (!item) throw new Error(`QuickAnswers: no FAQ answer for "${q}"`)
    return item
  })
  return (
    <section aria-labelledby={id} className="py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Reveal>
          <h2 id={id} className="font-serif text-3xl leading-tight text-ink-950 sm:text-4xl">
            {heading}
          </h2>
          <div className="mt-6">
            {items.map((item) => (
              <FaqItem key={item.q} question={item.q} answer={item.a} />
            ))}
          </div>
          <Link
            to="/faq"
            className="mt-6 inline-flex items-center gap-1.5 font-semibold text-accent-dark transition-colors duration-200 hover:text-ink-950"
          >
            All questions
            <ChevronRightIcon className="size-4" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
