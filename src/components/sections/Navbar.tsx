import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { NAV_ITEMS } from "@/data/content";
import { cn } from "@/lib/cn";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-500 ease-bloom",
        solid ? "bg-emerald-deep/95 backdrop-blur-md" : "bg-transparent",
      )}
    >
      <Container className="flex h-[4.5rem] items-center justify-between">
        <Logo tone="light" />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-9">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-[0.95rem] text-ivory/80 transition-colors hover:text-gold"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a href="#/login" className="px-4 py-2 text-[0.95rem] text-ivory transition-colors hover:text-gold">
            Log in
          </a>
          <ButtonLink href="#/register" variant="gold">
            Register
          </ButtonLink>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-full text-ivory lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </Container>

      <div
        id="mobile-menu"
        hidden={!open}
        className="border-t border-ivory/10 bg-emerald-deep lg:hidden"
      >
        <Container className="py-6">
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item) => (
              <li key={item.href} className="border-b border-ivory/10">
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block py-4 font-display text-2xl text-ivory"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex gap-3">
            <ButtonLink href="#/register" variant="gold" className="flex-1">
              Register
            </ButtonLink>
            <ButtonLink href="#/login" variant="quietLight" className="flex-1">
              Log in
            </ButtonLink>
          </div>
        </Container>
      </div>
    </header>
  );
}
