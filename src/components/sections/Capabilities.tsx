import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CAPABILITIES } from "@/data/content";
import { cn } from "@/lib/cn";

export function Capabilities() {
  return (
    <section id="capabilities" aria-labelledby="capabilities-title" className="bg-ivory-dim/70 py-24 sm:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            id="capabilities-title"
            title="Six capabilities, one connected network."
            intro="Each tool works on the same profiles and relationships, so what you learn in discovery carries through to matching, referrals and your pipeline."
          />
        </Reveal>

        <ul className="mt-16 grid gap-x-16 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
          {CAPABILITIES.map((item, i) => {
            const isAI = item.id === "bloom-ai";
            return (
              <li key={item.id} className="hairline py-10 lg:pr-4">
                <Reveal delay={(i % 3) * 80}>
                  <span
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-full border",
                      isAI
                        ? "border-gold bg-emerald-deep text-gold"
                        : "border-emerald/40 text-emerald",
                    )}
                  >
                    <Icon name={item.icon} size={24} />
                  </span>
                  <h3 className="mt-6 text-[1.7rem] leading-tight text-emerald-deep">{item.title}</h3>
                  <p className="mt-3 text-[1.02rem] text-ink/75">{item.body}</p>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
