import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CATEGORIES } from "@/data/content";
import { cn } from "@/lib/cn";

export function Categories() {
  const [active, setActive] = useState(0);
  const current = CATEGORIES[active];

  return (
    <section id="categories" aria-labelledby="categories-title" className="bg-ivory-dim/70 py-24 sm:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            id="categories-title"
            title="Explore the sectors building on BloomBiz."
            intro="Choose a parent sector to see the specific industries and service specialisms you can connect with."
          />
        </Reveal>

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-20">
          <ul aria-label="Business categories">
            {CATEGORIES.map((cat, i) => {
              const selected = i === active;
              return (
                <li key={cat.id} className="hairline last:border-b last:border-emerald-deep/15">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    className={cn(
                      "group flex w-full items-baseline justify-between gap-6 py-5 text-left transition-colors duration-300",
                      selected ? "text-emerald-deep" : "text-ink/55 hover:text-emerald-deep",
                    )}
                  >
                    <span
                      className={cn(
                        "font-display text-[1.65rem] leading-tight transition-transform duration-500 ease-bloom sm:text-[1.9rem]",
                        selected && "translate-x-2",
                      )}
                    >
                      {cat.name}
                    </span>
                    <span
                      className={cn(
                        "flex-none text-xs uppercase tracking-wider transition-colors",
                        selected ? "text-gold-deep" : "text-ink/45",
                      )}
                    >
                      {cat.subcategories.length} specialisms
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <div aria-live="polite" className="border-l-2 border-gold pl-8">
              <h3 className="text-display-md text-emerald-deep">{current.name}</h3>
              <p className="mt-4 max-w-prose text-ink/75">{current.detail}</p>

              <p className="mt-8 text-sm font-medium text-emerald-deep">Subcategories &amp; specialisms</p>
              <ul className="mt-3 space-y-2">
                {current.subcategories.map((sub) => (
                  <li key={sub} className="flex items-center gap-3 text-ink/80">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald" />
                    {sub}
                  </li>
                ))}
              </ul>

              <a
                href="#/register"
                className="mt-8 inline-block font-medium text-emerald underline decoration-emerald/40 underline-offset-4 transition-colors hover:text-emerald-deep hover:decoration-emerald-deep"
              >
                Register in {current.name}
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}