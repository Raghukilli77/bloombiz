import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  id?: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}

/** Left-aligned heading with an optional intro paragraph. */
export function SectionHeading({ id, title, intro, tone = "light", className }: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <header className={cn("max-w-3xl", className)}>
      <h2 id={id} className={cn("text-display-lg", dark ? "text-ivory" : "text-emerald-deep")}>
        {title}
      </h2>
      {intro ? (
        <p className={cn("mt-6 max-w-prose text-lg", dark ? "text-ivory/75" : "text-ink/75")}>{intro}</p>
      ) : null}
    </header>
  );
}
