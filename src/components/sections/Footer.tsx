import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { BRAND, FOOTER_COLUMNS } from "@/data/content";

export function Footer() {
  return (
    <footer className="bg-navy text-ivory">
      <Container className="py-16 sm:py-20">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
          <div>
            <Logo tone="light" />
            <p className="mt-6 max-w-xs font-display text-2xl leading-snug text-ivory/90">{BRAND.tagline}</p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="font-sans text-sm font-semibold text-gold">{col.title}</h2>
                <ul className="mt-5 space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className="text-[0.97rem] text-ivory/75 transition-colors hover:text-ivory">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="hairline-light mt-16 flex flex-col gap-3 pt-8 text-sm text-ivory/55 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 BloomBiz. All rights reserved.</p>
          <p>
            Questions? Write to{" "}
            <a href={`mailto:${BRAND.email}`} className="text-ivory/80 underline underline-offset-4 hover:text-gold">
              {BRAND.email}
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
