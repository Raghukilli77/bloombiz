import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { STEPS } from "@/data/content";

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="bg-navy py-24 text-ivory sm:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            id="how-title"
            tone="dark"
            title="From first search to lasting partnership in five steps."
            intro="BloomBiz is built around the way relationships actually form: you look, you learn, you approach, you follow up."
          />
        </Reveal>

        <ol className="mt-16 lg:mt-24 lg:grid lg:grid-cols-5">
          {STEPS.map((step, i) => {
            const last = i === STEPS.length - 1;
            return (
              <li key={step.title} className="relative pb-12 pl-16 last:pb-0 lg:pb-0 lg:pl-0 lg:pr-8 lg:pt-16">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-gold bg-navy font-display text-lg text-gold"
                >
                  {i + 1}
                </span>
                {!last ? (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-[1.125rem] top-11 w-px bg-ivory/20 lg:bottom-auto lg:left-12 lg:right-3 lg:top-[1.125rem] lg:h-px lg:w-auto"
                  />
                ) : null}
                <Reveal delay={i * 110}>
                  <h3 className="text-[1.45rem] leading-snug text-ivory">
                    <span className="sr-only">Step {i + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[0.98rem] text-ivory/70">{step.body}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
