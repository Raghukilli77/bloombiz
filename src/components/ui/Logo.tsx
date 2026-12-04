import { cn } from "@/lib/cn";

interface LogoProps {
  tone?: "light" | "dark";
  className?: string;
}

/** BloomBiz mark: six linked nodes around a core, like petals of a bloom. */
export function Logo({ tone = "dark", className }: LogoProps) {
  const text = tone === "dark" ? "text-emerald-deep" : "text-ivory";
  const stroke = tone === "dark" ? "#167C67" : "#C6A66A";
  return (
    <a
      href="#/"
      aria-label="BloomBiz home"
      className={cn("inline-flex items-center gap-3", className)}
    >
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <g stroke={stroke} strokeWidth="1.5" strokeLinecap="round" fill="none">
          <path d="M16 16V6.5M16 16l8.2-4.75M16 16l8.2 4.75M16 16v9.5M16 16l-8.2 4.75M16 16l-8.2-4.75" />
        </g>
        <circle cx="16" cy="16" r="3.2" fill="#C6A66A" />
        {[
          [16, 6.5],
          [24.2, 11.25],
          [24.2, 20.75],
          [16, 25.5],
          [7.8, 20.75],
          [7.8, 11.25],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill={stroke} />
        ))}
      </svg>
      <span className={cn("font-display text-[1.45rem] font-medium leading-none tracking-tight", text)}>
        BloomBiz
      </span>
    </a>
  );
}
