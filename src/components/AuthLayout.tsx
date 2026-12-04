import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  aside: { heading: string; points: string[] };
  children: ReactNode;
  footer: ReactNode;
}

/** Shared two-panel layout for login and registration. */
export function AuthLayout({ title, subtitle, aside, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <aside className="relative isolate hidden overflow-hidden bg-emerald-deep p-14 text-ivory lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 -z-10" />
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="pointer-events-none absolute -bottom-40 -left-40 -z-10 h-[40rem] w-[40rem] text-ivory/10"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="300" cy="300" r="110" strokeDasharray="2 7" />
          <circle cx="300" cy="300" r="200" strokeDasharray="2 7" />
          <circle cx="300" cy="300" r="290" strokeDasharray="2 7" />
          <circle cx="300" cy="300" r="6" fill="#C6A66A" stroke="none" />
        </svg>

        <Logo tone="light" />

        <div>
          <h2 className="max-w-sm text-display-md text-ivory">{aside.heading}</h2>
          <ul className="mt-8 space-y-4 text-ivory/80">
            {aside.points.map((p) => (
              <li key={p} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-gold" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <p className="font-display text-xl text-ivory/70">Connect Smart. Grow Together.</p>
      </aside>

      <main id="main" className="flex flex-col bg-ivory px-6 py-10 sm:px-12 lg:px-20">
        <div className="mb-10 flex items-center justify-between lg:hidden">
          <Logo tone="dark" />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6">
          <h1 className="text-display-md text-emerald-deep">{title}</h1>
          <p className="mt-3 text-ink/70">{subtitle}</p>
          <div className="mt-10">{children}</div>
          <div className="mt-10 border-t border-emerald-deep/15 pt-6 text-[0.97rem] text-ink/75">{footer}</div>
        </div>
      </main>
    </div>
  );
}
