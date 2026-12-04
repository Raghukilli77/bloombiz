import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { PROBLEM_POINTS } from "@/data/content";

export function Problem() {
  return (
    <section aria-labelledby="problem-title" className="bg-ivory py-24 sm:py-32">
      <Container className="grid gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-24">
        <Reveal>
          <h2 id="problem-title" className="text-display-lg text-emerald-deep">
            Growth still depends on who you happen to know.
          </h2>
          <p className="mt-6 max-w-prose text-lg text-ink/75">
            Most businesses build their network by chance: a conference, a favour, a name passed along. The result is
            a small circle of contacts and a long list of partners you never met.
          </p>
        </Reveal>

        <ul>
          {PROBLEM_POINTS.map((point, i) => (
            <li key={point.title} className="hairline py-9 first:pt-0 first:border-t-0 lg:first:pt-2">
              <Reveal delay={i * 90}>
                <h3 className="text-display-md text-emerald-deep">{point.title}</h3>
                <p className="mt-3 max-w-prose text-ink/75">{point.body}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
