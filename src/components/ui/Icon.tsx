import type { SVGProps } from "react";

/**
 * A small, consistent icon set: 24px grid, 1.5 stroke, round caps.
 * Icons are decorative by default (aria-hidden) and become labelled
 * when a `title` is passed.
 */
export type IconName =
  | "discover"
  | "match"
  | "referral"
  | "connection"
  | "leads"
  | "spark"
  | "arrow"
  | "check"
  | "menu"
  | "close"
  | "search"
  | "send"
  | "eye"
  | "eyeOff"
  | "building"
  | "handshake";

const PATHS: Record<IconName, JSX.Element> = {
  discover: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 5 5" />
      <path d="M10.5 7.5v6M7.5 10.5h6" />
    </>
  ),
  match: (
    <>
      <circle cx="8" cy="12" r="4.5" />
      <circle cx="16" cy="12" r="4.5" />
    </>
  ),
  referral: (
    <>
      <circle cx="5.5" cy="12" r="2" />
      <circle cx="18.5" cy="6" r="2" />
      <circle cx="18.5" cy="18" r="2" />
      <path d="M7.5 11.2 16.6 6.8M7.5 12.8l9.1 4.4" />
    </>
  ),
  connection: (
    <>
      <path d="M9.5 14.5a3.5 3.5 0 0 1 0-5l3-3a3.5 3.5 0 0 1 5 5l-1 1" />
      <path d="M14.5 9.5a3.5 3.5 0 0 1 0 5l-3 3a3.5 3.5 0 0 1-5-5l1-1" />
    </>
  ),
  leads: (
    <>
      <path d="M4 5h16l-6 7.5V19l-4-2v-4.5z" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z" />
      <path d="M19 16.5c.2 1.4.7 1.9 2 2-1.3.2-1.8.7-2 2-.2-1.3-.7-1.8-2-2 1.3-.1 1.8-.6 2-2Z" />
    </>
  ),
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  menu: <path d="M4 8h16M4 16h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </>
  ),
  send: <path d="M4 12 20 4l-5 16-3.5-6.5z" />,
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M4 4l16 16" />
      <path d="M9.9 5.8A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.8M6.4 7.6A16 16 0 0 0 2.5 12S6 18.5 12 18.5c1.4 0 2.7-.3 3.8-.8" />
      <path d="M10 10a2.8 2.8 0 0 0 4 4" />
    </>
  ),
  building: (
    <>
      <path d="M5 20V5.5L13 3v17" />
      <path d="M13 9h6v11M3 20h18" />
      <path d="M8 8.5h2M8 12h2M8 15.5h2" />
    </>
  ),
  handshake: (
    <>
      <path d="m3 11 4-4 4 1.5 3-1.5 4 3.5 3 .5v4l-4 3-3.5-1-2.5 1.5L6 16z" />
      <path d="m8 15 2.5 2M11 13l2.5 2" />
    </>
  ),
};

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  size?: number;
  title?: string;
}

export function Icon({ name, size = 24, title, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}
