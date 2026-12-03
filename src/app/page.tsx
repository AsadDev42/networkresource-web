import type { Metadata } from "next";
import { HomeHero } from "@/components/home/HomeHero";
import { Reveal, SplitHeading } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/primitives";
import { QuoteForm } from "@/components/forms/QuoteForm";
import { capabilities, company, outcomes } from "@/content/site";

export const metadata: Metadata = {
  title: { absolute: "Network Resource | Business IT Support for the San Francisco Bay Area" },
  description:
    "Flat-fee managed IT, 24/7 network monitoring, office network relocation and advisory consulting for Bay Area businesses since 1998.",
  alternates: { canonical: "/" },
};

const OUTCOME_ICONS = [
  <path key="a" d="M4 17 9 11l4 3 7-8" />,
  <path key="b" d="M12 3a9 9 0 1 0 9 9M12 7v5l3 2" />,
  <path key="c" d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" />,
  <path key="d" d="M5 12h3l2 6 4-12 2 6h3" />,
];

export default function HomePage() {
  return (
    <>
      <HomeHero />

      {/* Services we provide + quick service form (both from the original homepage) */}
      <section className="section-y border-y border-bone-50/[0.07] bg-ink-900" aria-labelledby="capabilities-heading">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h2 id="capabilities-heading" className="t-h2">
              Services we <span className="t-accent">provide</span>
            </h2>
            <p className="t-lead mt-6 max-w-[38rem] text-mist-300">
              Network Resource brings clear thinking to the simplest and the most complex IT issues. Whether it&apos;s
              fixed-fee monthly support or complex IT project management, we have the depth and expertise to handle it.
            </p>
            <ul className="mt-10 grid gap-x-10 sm:grid-cols-2">
              {capabilities.map((c) => (
                <li key={c} className="flex items-center gap-3 border-t border-bone-50/[0.08] py-4 text-[1rem] text-bone-50">
                  <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-blue-300" aria-hidden="true">
                    <path d="m3 8.5 3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-[var(--radius-card)] border border-bone-50/10 bg-ink-950 p-6 md:p-8">
              <h3 id="quick-service" className="t-h3">
                Quick service for your IT needs
              </h3>
              <p className="mt-2 text-[0.95rem] text-mist-400">
                Or call{" "}
                <a href={`tel:${company.phones.tollFree.tel}`} className="font-semibold text-bone-50 underline decoration-current/25 underline-offset-4 hover:decoration-current">
                  {company.phones.tollFree.display}
                </a>
              </p>
              <div className="mt-6">
                <QuoteForm variant="quick" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why / outcomes */}
      <section className="section-y relative bg-ink-950" aria-labelledby="why-heading">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SplitHeading id="why-heading" lines={["No in-house IT team?", "*You have one now*"]} className="t-h1" />
            </div>
            <Reveal className="lg:col-span-4 lg:col-start-9">
              <p className="t-lead text-mist-300">A team of technical experts for a flat fee, with lower costs and higher productivity.</p>
            </Reveal>
          </div>
          <Reveal stagger={0.08} as="ul" className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {outcomes.map((o, i) => (
              <li key={o.title}>
                <div className="h-full rounded-[20px] border border-bone-50/10 bg-ink-900 p-7">
                  <span className="grid size-12 place-items-center rounded-xl border border-blue-400/25 bg-blue-500/10 text-blue-300">
                    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {OUTCOME_ICONS[i]}
                    </svg>
                  </span>
                  <h3 className="t-h4 mt-10 text-bone-50">{o.title}</h3>
                  <p className="mt-2 text-[0.95rem] text-mist-400">{o.body}</p>
                </div>
              </li>
            ))}
          </Reveal>
          <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Button href="/about" variant="ghost">
              About Network Resource
            </Button>
            <a href={`tel:${company.phones.tollFree.tel}`} className="font-semibold text-mist-300 transition-colors hover:text-bone-50">
              Call us now: {company.phones.tollFree.display}
            </a>
          </div>
        </div>
      </section>

    </>
  );
}
