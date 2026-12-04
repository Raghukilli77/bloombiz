import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "gold" | "quiet" | "quietLight";
type Size = "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-emerald-deep text-ivory hover:bg-emerald",
  gold: "bg-gold text-emerald-deep hover:bg-ivory",
  quiet: "border border-emerald-deep/30 text-emerald-deep hover:border-emerald-deep hover:bg-emerald-deep/5",
  quietLight: "border border-ivory/35 text-ivory hover:border-ivory hover:bg-ivory/10",
};

const SIZES: Record<Size, string> = {
  md: "h-11 px-6 text-[0.95rem]",
  lg: "h-14 px-8 text-base",
};

function classes(variant: Variant, size: Size, className?: string) {
  return cn(
    "inline-flex select-none items-center justify-center gap-2 rounded-full font-medium",
    "transition-colors duration-300 ease-bloom disabled:cursor-not-allowed disabled:opacity-60",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

interface CommonProps {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  type = "button",
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={classes(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: CommonProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={classes(variant, size, className)} {...rest}>
      {children}
    </a>
  );
}
