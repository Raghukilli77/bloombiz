import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export function CallToAction() {
  return (
    <section
      aria-labelledby="cta-title"
      className="relative isolate overflow-hidden bg-emerald-deep py-28 text-ivory sm:py-36"
    >
      {/* Quiet orbit lines echo the hero network */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 800"
        className="pointer-events-none absolute -right-48 top-1/2 -z-10 h-[52rem] w-[52rem] -translate-y-1/2 text-ivory/10"
        fill="none"
        stroke="currentColor"
      >
        <circle cx="400" cy="400" r="140" strokeDasharray="2 7" />
        <circle cx="400" cy="400" r="260" strokeDasharray="2 7" />
        <circle cx="400" cy="400" r="380" strokeDasharray="2 7" />
        <circle cx="400" cy="400" r="6" fill="#C6A66A" stroke="none" />
      </svg>

      <Container>
        <Reveal>
          <h2 id="cta-title" className="max-w-3xl text-display-lg">
            The partner you need may already be a member.
          </h2>
          <p className="mt-6 max-w-prose text-lg text-ivory/75">
            Create your profile, tell BloomBiz what you are looking for, and review your first matches today.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="#/register" variant="gold" size="lg">
              Register your business
            </ButtonLink>
            <ButtonLink href="#/login" variant="quietLight" size="lg">
              Log in
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
