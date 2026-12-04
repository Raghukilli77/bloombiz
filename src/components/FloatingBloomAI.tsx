import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/cn";

interface BusinessRecommendation {
  id: string;
  business_name: string;
  account_type?: string | null;
  category?: string | null;
  subcategory?: string | null;
  city: string;
  service_area?: string | null;
  address?: string | null;
  phone: string;
  email: string;
  description?: string | null;
  services?: string[];
}

interface ChatMessage {
  from: "member" | "bloom";
  text: string;
  businesses?: BusinessRecommendation[];
  hasMore?: boolean;
}

interface ChatAPIResponse {
  response: string;
  businesses?: BusinessRecommendation[];
  session_id: string;
  has_more?: boolean;
}

const API_BASE =
  (import.meta.env.VITE_BLOOM_AI_URL as string | undefined)?.replace(/\/$/, "") ?? "";
const SESSION_STORAGE_KEY = "bloom_ai_session_id";
const REQUEST_TIMEOUT = 30000;

const INITIAL_GREETING =
  "Hello! 👋 I'm BLOOM AI. Ask me to find verified businesses, suppliers, or service providers by category or city.";

const SUGGESTED_PROMPTS = [
  "I want a developer to build websites",
  "Find footwear in Jaggampeta",
  "Find restaurants",
  "Find service providers",
];

export function FloatingBloomAI() {
  const { session, user, business, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(() => {
    try {
      return window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [failedQuery, setFailedQuery] = useState("");

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, open]);

  const sendQuery = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || loading) return;

    setError("");
    setFailedQuery("");
    setInput("");
    setMessages((prev) => [...prev, { from: "member", text: query }]);
    setLoading(true);

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }

      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          message: query,
          session_id: sessionId,
          user_name:
            business?.owner_name ||
            profile?.full_name ||
            (user?.user_metadata?.full_name as string | undefined) ||
            null,
          source: "web",
        }),
      });

      const data = (await res.json().catch(() => null)) as
        | (ChatAPIResponse & { detail?: string })
        | null;

      if (!res.ok) {
        throw new Error(
          data && typeof data.detail === "string"
            ? data.detail
            : `Request failed (HTTP ${res.status}).`
        );
      }

      if (!data || typeof data.response !== "string") {
        throw new Error("Invalid response from BLOOM AI.");
      }

      if (data.session_id) {
        setSessionId(data.session_id);
        try {
          window.sessionStorage.setItem(SESSION_STORAGE_KEY, data.session_id);
        } catch {
          // ignore storage errors
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          from: "bloom",
          text: data.response,
          businesses: Array.isArray(data.businesses) ? data.businesses : [],
          hasMore: data.has_more === true,
        },
      ]);
    } catch (err) {
      let msg = "Unable to reach BLOOM AI. Please try again.";
      if (err instanceof Error) {
        msg =
          err.name === "AbortError"
            ? "Request timed out. Please try again."
            : err.message;
      }
      setError(msg);
      setFailedQuery(query);
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuery(input);
  };

  const startNewChat = () => {
    setMessages([]);
    setError("");
    setFailedQuery("");
    setInput("");
    setSessionId(null);
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <>
      {open ? (
        <section
          aria-label="BLOOM AI floating assistant"
          className="fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-[26rem] flex-col rounded-[1.5rem] border border-gold/25 bg-emerald-deep p-4 shadow-[0_30px_60px_-20px_rgba(9,45,42,0.75)] sm:right-6 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-ivory/10 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-emerald-deep">
                <Icon name="spark" size={18} />
              </span>
              <div>
                <h2 className="font-display text-lg leading-none text-ivory">BLOOM AI</h2>
                <p className="mt-0.5 text-[11px] text-ivory/60">Business Discovery</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {messages.length > 0 ? (
                <button
                  type="button"
                  onClick={startNewChat}
                  disabled={loading}
                  className="rounded-full border border-ivory/20 px-2.5 py-1 text-[11px] font-medium text-ivory/80 transition-colors hover:border-ivory/40 hover:text-ivory disabled:opacity-50"
                >
                  New chat
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close BLOOM AI"
                className="flex h-8 w-8 items-center justify-center rounded-full text-ivory/70 transition-colors hover:bg-ivory/10 hover:text-ivory"
              >
                <Icon name="close" size={18} />
              </button>
            </div>
          </div>

          <div ref={scrollRef} className="max-h-[22rem] space-y-3 overflow-y-auto py-4 pr-1">
            <div className="flex justify-start">
              <p className="max-w-[90%] rounded-2xl rounded-bl-md border border-ivory/15 px-3.5 py-2.5 text-sm leading-relaxed text-ivory/90">
                {INITIAL_GREETING}
              </p>
            </div>

            {messages.length === 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={loading}
                    onClick={() => void sendQuery(prompt)}
                    className="rounded-full border border-gold/35 bg-gold/10 px-2.5 py-1 text-xs font-medium text-gold transition-colors hover:bg-gold/20 disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : null}

            {messages.map((turn, i) => (
              <div
                key={i}
                className={cn("flex flex-col gap-2", turn.from === "member" ? "items-end" : "items-start")}
              >
                <p
                  className={cn(
                    "max-w-[90%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                    turn.from === "member"
                      ? "rounded-br-md bg-ivory text-emerald-deep"
                      : "rounded-bl-md border border-ivory/15 text-ivory/90"
                  )}
                >
                  {turn.text}
                </p>

                {turn.businesses && turn.businesses.length > 0 ? (
                  <div className="w-full space-y-2">
                    {turn.businesses.map((biz) => (
                      <div
                        key={biz.id}
                        className="rounded-xl border border-ivory/15 bg-ivory/5 p-3 text-xs text-ivory/90"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-sm font-semibold text-ivory">
                            {biz.business_name}
                          </span>
                          <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[11px] font-medium text-gold">
                            {biz.account_type === "provider" ? "Service Provider" : "Business"}
                          </span>
                        </div>
                        <p className="mt-1 text-ivory/70">
                          {[biz.category, biz.subcategory, biz.city].filter(Boolean).join(" • ")}
                        </p>
                        {biz.services && biz.services.length > 0 ? (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {biz.services.map((svc) => (
                              <span
                                key={svc}
                                className="rounded bg-ivory/10 px-2 py-0.5 text-[11px] text-ivory/85"
                              >
                                {svc}
                              </span>
                            ))}
                          </div>
                        ) : null}
                        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-ivory/80">
                          <a
                            href={`tel:${biz.phone}`}
                            className="underline decoration-ivory/30 underline-offset-2 hover:text-gold"
                          >
                            {biz.phone}
                          </a>
                          <a
                            href={`mailto:${biz.email}`}
                            className="underline decoration-ivory/30 underline-offset-2 hover:text-gold"
                          >
                            {biz.email}
                          </a>
                        </p>
                      </div>
                    ))}
                    {turn.hasMore && i === messages.length - 1 && !loading ? (
                      <button
                        type="button"
                        onClick={() => void sendQuery("Show me more")}
                        className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-medium text-gold transition-colors hover:bg-gold/20"
                      >
                        Show more results
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ))}

            {loading ? (
              <div className="flex justify-start" role="status" aria-live="polite">
                <p className="rounded-2xl rounded-bl-md border border-ivory/15 px-3.5 py-2.5 text-xs text-ivory/70">
                  Searching BloomBiz network...
                </p>
              </div>
            ) : null}
          </div>

          {error ? (
            <div
              role="alert"
              className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-red-400/30 bg-red-950/40 px-3 py-2 text-xs text-red-200"
            >
              <span>{error}</span>
              {failedQuery ? (
                <button
                  type="button"
                  onClick={() => void sendQuery(failedQuery)}
                  className="flex-none font-medium text-gold underline underline-offset-2"
                >
                  Retry
                </button>
              ) : null}
            </div>
          ) : null}

          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 rounded-full border border-ivory/20 bg-ivory/5 px-3.5 py-1 focus-within:border-gold/70"
          >
            <label htmlFor="floating-bloom-ai-input" className="sr-only">
              Ask BLOOM AI
            </label>
            <input
              ref={inputRef}
              id="floating-bloom-ai-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask BLOOM AI..."
              maxLength={500}
              disabled={loading}
              className="w-full bg-transparent py-1.5 text-sm text-ivory placeholder:text-ivory/45 focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message to BLOOM AI"
              className="flex h-8 w-8 flex-none items-center justify-center rounded-full text-gold transition-colors hover:bg-ivory/10 disabled:opacity-40"
            >
              <Icon name="send" size={16} />
            </button>
          </form>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close BLOOM AI chat" : "Open BLOOM AI chat"}
        className="fixed bottom-4 right-4 z-50 flex items-center gap-2.5 rounded-full border border-gold/40 bg-emerald-deep px-4 py-2.5 text-sm font-medium text-ivory shadow-[0_18px_40px_-12px_rgba(9,45,42,0.65)] transition-transform hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-gold/70 sm:bottom-5 sm:right-6"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold text-emerald-deep">
          <Icon name={open ? "close" : "spark"} size={16} />
        </span>
        <span>{open ? "Close" : "Ask BLOOM AI"}</span>
      </button>
    </>
  );
}
