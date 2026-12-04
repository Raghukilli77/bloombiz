export type Errors<T extends string> = Partial<Record<T, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS = /^\d{10,15}$/;

export function isEmail(value: string): boolean {
  return EMAIL.test(value.trim());
}

export function required(value: string, message: string): string | undefined {
  return value.trim() ? undefined : message;
}

export function validateEmail(value: string): string | undefined {
  if (!value.trim()) return "Enter your work email address.";
  if (!isEmail(value)) return "Enter an email address in the format name@company.com.";
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Enter a contact phone or WhatsApp number.";
  const digits = trimmed.replace(/[\s\-().+]/g, "");
  if (!PHONE_DIGITS.test(digits)) {
    return "Enter a valid 10 to 15 digit phone number (e.g., +91 98765 43210).";
  }
  return undefined;
}

export function validateList(value: string, message: string): string | undefined {
  const items = value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? undefined : message;
}

export function validatePassword(value: string, minLength = 8): string | undefined {
  if (!value) return "Enter a password.";
  if (value.length < minLength) return `Use at least ${minLength} characters.`;
  return undefined;
}

/** Drops undefined entries so `Object.keys(errors).length` reflects real errors. */
export function compact<T extends string>(errors: Errors<T>): Errors<T> {
  const out: Errors<T> = {};
  (Object.keys(errors) as T[]).forEach((k) => {
    if (errors[k]) out[k] = errors[k];
  });
  return out;
}