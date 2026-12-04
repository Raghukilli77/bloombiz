import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { NetworkViz } from "@/components/NetworkViz";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-emerald-deep pt-[4.5rem] text-ivory"
    >
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 -z-10" />

      <Container className="grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-6 lg:py-28">
        <div>
          <h1 id="hero-title" className="text-display-xl">
            Connect Smart.
            <br />
            Grow Together.
          </h1>
          <p className="mt-8 max-w-[34rem] text-lg text-ivory/80 sm:text-xl sm:leading-relaxed">
            BloomBiz is a business networking ecosystem. Companies and service providers discover one another, get
            matched on what they need, and turn introductions into lasting work.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="#/register" variant="gold" size="lg">
              Register your business
            </ButtonLink>
            <ButtonLink href="#how-it-works" variant="quietLight" size="lg">
              See how it works
            </ButtonLink>
          </div>
          <p className="mt-8 max-w-[30rem] text-[0.95rem] text-ivory/60">
            Already a member?{" "}
            <a href="#/login" className="text-gold underline decoration-gold/40 underline-offset-4 hover:decoration-gold">
              Log in to your network
            </a>
          </p>
        </div>

        <div className="mx-auto w-full max-w-[34rem] lg:max-w-none">
          <NetworkViz className="h-auto w-full" />
        </div>
      </Container>
    </section>
  );
}
