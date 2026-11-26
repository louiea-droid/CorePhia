import { Helmet } from "react-helmet-async"
import { Link } from "react-router-dom"
import { StethoscopeIcon } from "../components/icons"
import { FaqItem } from "../components/QuickAnswers"
import { faqGroups } from "../data/faq"
import Reveal from "../components/Reveal"
import ReviewedLine from "../components/ReviewedLine"

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqGroups.flatMap((group) =>
    group.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  ),
}

export default function Faq() {
  return (
    <>
      <Helmet>
        <title>FAQs | CorePhia Weight Loss Program in Tampa</title>
        <meta
          name="description"
          content="Answers about CorePhia's Tampa weight loss program: who qualifies, how medication is decided, what it costs, and how your care works."
        />
        <link rel="canonical" href="https://corephia.com/faq" />
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>

      <section aria-labelledby="faq-heading" className="mx-auto max-w-4xl px-4 pt-16 pb-12 sm:px-6">
        <p className="text-xs font-semibold tracking-widest text-accent-dark uppercase">FAQs</p>
        <h1 id="faq-heading" className="mt-3 font-serif text-4xl leading-tight text-ink-950 sm:text-5xl">
          Questions worth
          <br />
          <span className="text-accent-dark">a straight answer.</span>
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-ink-950/70">
          What the program includes, how medication is actually handled, who it's for and what it costs. If
          something you need isn't here, ask us directly. We would rather answer it properly.
        </p>
        <ReviewedLine className="mt-4" />
      </section>

      {faqGroups.map((group, groupIndex) => (
        <section
          key={group.title}
          aria-labelledby={`faq-group-${groupIndex}`}
          className={groupIndex % 2 === 1 ? "bg-paper-100/60 py-14 sm:py-16" : "py-14 sm:py-16"}
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <Reveal>
              <h2
                id={`faq-group-${groupIndex}`}
                className="font-serif text-2xl leading-tight text-ink-950 sm:text-3xl"
              >
                {group.title}
              </h2>
              <div className="mt-6">
                {group.items.map((item) => (
                  <FaqItem key={item.q} question={item.q} answer={item.a} />
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      ))}

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <Reveal>
          <div className="flex flex-col items-start gap-5 rounded-3xl bg-gradient-to-br from-ink-950 via-ink-900 to-accent-dark p-8 sm:p-12">
            <StethoscopeIcon className="size-10 text-accent" />
            <h2 className="font-serif text-2xl leading-tight text-paper-100 sm:text-3xl">
              Still have a question?
            </h2>
            <p className="max-w-md text-paper-100/70">
              Ask us before you commit to anything. A member of our care team can walk you through how the
              program would work for you.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/intake"
                className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink-950 transition-colors duration-200 ease-out-smooth hover:bg-ink-950 hover:text-paper-50"
              >
                Get started
              </Link>
              <Link
                to="/contact"
                className="rounded-full border border-paper-100/25 px-6 py-3 text-sm font-semibold text-paper-100 transition-colors duration-200 ease-out-smooth hover:bg-paper-100/10"
              >
                Contact us
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
