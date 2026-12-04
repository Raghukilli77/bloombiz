import { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { REGISTRATION_PATHS } from "@/data/content";
import { cn } from "@/lib/cn";

export function RegistrationPaths() {
  const [active, setActive] = useState(0);
  const base = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = REGISTRATION_PATHS[active];

  // Arrow-key navigation for the tablist, per the WAI-ARIA tabs pattern.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = REGISTRATION_PATHS.length - 1;
    let next = active;
    if (e.key === "ArrowRight") next = active === last ? 0 : active + 1;
    else if (e.key === "ArrowLeft") next = active === 0 ? last : active - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="register" aria-labelledby="register-title" className="bg-ivory py-24 sm:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            id="register-title"
            title="Two ways to join, one shared network."
            intro="Whether you run a company or serve companies, your profile is reviewed before it appears, so members can trust who they meet."
          />
        </Reveal>

        <div className="mt-14 lg:mt-16">
          <div
            role="tablist"
            aria-label="Registration type"
            onKeyDown={onKeyDown}
            className="inline-flex rounded-full border border-emerald-deep/20 p-1"
          >
            {REGISTRATION_PATHS.map((path, i) => {
              const selected = i === active;
              return (
                <button
                  key={path.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  role="tab"
                  type="button"
                  id={`${base}-tab-${path.id}`}
                  aria-selected={selected}
                  aria-controls={`${base}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={cn(
                    "flex h-11 items-center gap-2 rounded-full px-5 text-[0.95rem] font-medium transition-colors duration-300",
                    selected ? "bg-emerald-deep text-ivory" : "text-emerald-deep hover:bg-emerald-deep/5",
                  )}
                >
                  <Icon name={path.icon} size={18} />
                  {path.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`${base}-panel`}
            aria-labelledby={`${base}-tab-${current.id}`}
            tabIndex={0}
            className="mt-10 grid gap-10 border-t border-emerald-deep/15 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20"
          >
            <div>
              <h3 className="text-display-md text-emerald-deep">{current.headline}</h3>
              <p className="mt-5 max-w-prose text-ink/75">{current.body}</p>
              <div className="mt-8">
                <ButtonLink href={`#/register?type=${current.id}`} size="lg">
                  {current.cta}
                </ButtonLink>
              </div>
            </div>

            <ul className="space-y-5 self-center">
              {current.benefits.map((b) => (
                <li key={b} className="flex items-start gap-4 border-b border-emerald-deep/10 pb-5 last:border-b-0 last:pb-0">
                  <span className="mt-1 text-emerald">
                    <Icon name="check" size={20} strokeWidth={2} />
                  </span>
                  <span className="text-ink/85">{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
