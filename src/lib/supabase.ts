import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log("URL loaded:", !!supabaseUrl);
console.log("Key loaded:", !!supabaseKey);
console.log("Key prefix:", supabaseKey?.slice(0, 15));

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);

interface SupabaseErrorLike {
  message?: string;
  details?: string | null;
  hint?: string | null;
}

export function formatSupabaseError(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (error && typeof error === "object") {
    const { message, details, hint } = error as SupabaseErrorLike;
    const parts = [message, details, hint]
      .filter((part): part is string => typeof part === "string" && part.trim().length > 0);
    if (parts.length > 0) {
      return parts.join(" — ");
    }
  }

  return fallback;
}