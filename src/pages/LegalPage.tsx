import { useEffect } from "react";
import { Navbar } from "@/components/sections/Navbar";
import { Footer } from "@/components/sections/Footer";
import { Container } from "@/components/ui/Container";
import { BRAND } from "@/data/content";

interface LegalPageProps {
  type: "privacy" | "terms";
}

export function LegalPage({ type }: LegalPageProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [type]);

  const isPrivacy = type === "privacy";

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <Navbar />
      <main className="flex-1 py-20 sm:py-28">
        <Container className="max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-widest text-gold-deep">
            {BRAND.name} Legal
          </p>
          <h1 className="mt-3 text-display-lg text-emerald-deep">
            {isPrivacy ? "Privacy Policy" : "Terms of Use"}
          </h1>
          <p className="mt-3 text-sm text-ink/60">Last updated: December 2026</p>

          <div className="mt-10 space-y-8 border-t border-emerald-deep/15 pt-10 text-ink/80 leading-relaxed">
            {isPrivacy ? (
              <>
                <section className="space-y-3">
                  <h2 className="font-display text-2xl text-emerald-deep">1. Information We Collect</h2>
                  <p>
                    When you register a business or service provider profile on {BRAND.name}, we collect your name,
                    company or practice name, work email, phone/WhatsApp number, sector, subcategory, city, service
                    locations, business address, and descriptions of the products or services you offer and seek.
                  </p>
                </section>

                <section className="space-y-3">
                  <h2 className="font-display text-2xl text-emerald-deep">2. How We Use Profile Data</h2>
                  <p>
                    Your profile information is used to verify business legitimacy, generate relevant B2B match
                    suggestions, and facilitate introductions through BLOOM AI. We never sell member data or share
                    your private contact details without your explicit approval.
                  </p>
                </section>

                <section className="space-y-3">
                  <h2 className="font-display text-2xl text-emerald-deep">3. Contact &amp; Data Requests</h2>
                  <p>
                    You can update or delete your profile data at any time by writing to{" "}
                    <a
                      href={`mailto:${BRAND.email}`}
                      className="font-medium text-emerald underline underline-offset-4 hover:text-emerald-deep"
                    >
                      {BRAND.email}
                    </a>
                    .
                  </p>
                </section>
              </>
            ) : (
              <>
                <section className="space-y-3">
                  <h2 className="font-display text-2xl text-emerald-deep">1. Verified Business Membership</h2>
                  <p>
                    By creating an account on {BRAND.name}, you confirm that the business or practice details submitted
                    are accurate and that you are authorised to represent the organisation. Profiles are subject to
                    verification prior to directory listing.
                  </p>
                </section>

                <section className="space-y-3">
                  <h2 className="font-display text-2xl text-emerald-deep">2. Introductions &amp; Conduct</h2>
                  <p>
                    Members agree to use {BRAND.name} and BLOOM AI solely for legitimate commercial networking,
                    referrals, and partnerships. Unsolicited bulk messaging or misrepresentation of credentials is not
                    permitted.
                  </p>
                </section>

                <section className="space-y-3">
                  <h2 className="font-display text-2xl text-emerald-deep">3. Support &amp; Questions</h2>
                  <p>
                    For questions regarding these terms, contact{" "}
                    <a
                      href={`mailto:${BRAND.email}`}
                      className="font-medium text-emerald underline underline-offset-4 hover:text-emerald-deep"
                    >
                      {BRAND.email}
                    </a>
                    .
                  </p>
                </section>
              </>
            )}

            <div className="pt-4">
              <a
                href="#/"
                className="font-medium text-emerald underline underline-offset-4 hover:text-emerald-deep"
              >
                &larr; Back to home
              </a>
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}