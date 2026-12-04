import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { useAuth } from "@/context/AuthContext";
import { BLOOM_CAPABILITIES } from "@/data/content";
import { cn } from "@/lib/cn";

// =====================================================
// TYPES
// =====================================================

interface BusinessRecommendation {
  id: string;
  business_name: string;
  account_type?: string | null;
  category?: string | null;
  subcategory?: string | null;
  city: string;
  service_area?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  description?: string | null;
  services?: string[];
}

interface ChatMessage {
  from: "member" | "bloom";
  text: string;
  businesses?: BusinessRecommendation[];
  hasMore?: boolean;
  intent?: string;
}

interface ChatAPIResponse {
  response: string;
  businesses?: BusinessRecommendation[];
  intent?: string;
  session_id: string;
  category?: string | null;
  location?: string | null;
  has_more?: boolean;
}

interface ChatAPIError {
  detail?: string;
}

// =====================================================
// CONFIGURATION
// =====================================================

const API_BASE =
  (import.meta.env.VITE_BLOOM_AI_URL as string | undefined)?.replace(/\/$/, "") ?? "";

const SESSION_STORAGE_KEY = "bloom_ai_session_id";
const REQUEST_TIMEOUT = 30000;

const INITIAL_GREETING =
  "Hello! 👋 Welcome to BLOOM AI. I'm your business discovery assistant. Tell me what business, product or service you're looking for, and I'll help you discover matching businesses.";

const SUGGESTED_PROMPTS = [
  "I want a developer to build websites",
  "Find footwear in Jaggampeta",
  "Find restaurants",
  "Find service providers",
];

// =====================================================
// COMPONENT
// =====================================================

export function BloomAI() {
  const { session } = useAuth();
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

  // ===================================================
  // AUTO SCROLL
  // ===================================================

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    const frame = window.requestAnimationFrame(() => {
      element.scrollTo({
        top: element.scrollHeight,
        behavior: "smooth",
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [messages, loading]);

  // ===================================================
  // SEND MESSAGE
  // ===================================================

  const sendQuery = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || loading) return;

    setError("");
    setFailedQuery("");
    setInput("");

    setMessages((previous) => [
      ...previous,
      {
        from: "member",
        text: query,
      },
    ]);

    setLoading(true);

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
    }, REQUEST_TIMEOUT);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }

      const response = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: query,
          session_id: sessionId,
          source: "web",
        }),
        signal: controller.signal,
      });

      const data: ChatAPIResponse | ChatAPIError = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        const detail =
          "detail" in data && typeof data.detail === "string"
            ? data.detail
            : `Request failed (HTTP ${response.status}).`;

        throw new Error(detail);
      }

      const result = data as ChatAPIResponse;

      if (
        typeof result.response !== "string" ||
        typeof result.session_id !== "string"
      ) {
        throw new Error("Invalid response received from BLOOM AI.");
      }

      setSessionId(result.session_id);

      try {
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, result.session_id);
      } catch {
        // Session can continue in component memory.
      }

      setMessages((previous) => [
        ...previous,
        {
          from: "bloom",
          text: result.response,
          businesses: Array.isArray(result.businesses)
            ? result.businesses
            : [],
          hasMore: result.has_more === true,
          intent: result.intent,
        },
      ]);
    } catch (err) {
      let message = "Unable to reach BLOOM AI. Please try again.";

      if (err instanceof Error) {
        if (err.name === "AbortError") {
          message = "Request timed out. Please try again.";
        } else {
          message = err.message;
        }
      }

      setError(message);
      setFailedQuery(query);
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
    }
  };

  // ===================================================
  // FORM SUBMISSION
  // ===================================================

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendQuery(input);
  };

  // ===================================================
  // RETRY
  // ===================================================

  const retryQuery = () => {
    if (failedQuery) {
      void sendQuery(failedQuery);
    }
  };

  // ===================================================
  // NEW CHAT
  // ===================================================

  const startNewChat = () => {
    if (loading) return;

    setMessages([]);
    setError("");
    setFailedQuery("");
    setInput("");
    setSessionId(null);

    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }

    inputRef.current?.focus();
  };

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <section
      id="bloom-ai"
      aria-labelledby="bloom-title"
      className="bg-ivory py-24 sm:py-32"
    >
      <Container className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        {/* LEFT CONTENT */}
        <Reveal>
          <h2 id="bloom-title" className="text-display-lg text-emerald-deep">
            Meet BLOOM AI, your business discovery assistant.
          </h2>

          <p className="mt-6 max-w-prose text-lg text-ink/75">
            Discover businesses, products and service providers through natural
            conversations. Just tell BLOOM AI what you need and where you need
            it.
          </p>

          <ul className="mt-9 space-y-4">
            {BLOOM_CAPABILITIES.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-emerald text-ivory">
                  <Icon name="check" size={14} strokeWidth={2} />
                </span>
                <span className="text-ink/85">{item}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* CHAT INTERFACE */}
        <figure
          aria-label="BLOOM AI business discovery assistant"
          className="rounded-[1.75rem] bg-emerald-deep p-5 shadow-[0_30px_60px_-30px_rgba(9,45,42,0.55)] sm:p-8"
        >
          {/* HEADER */}
          <div className="flex items-center justify-between gap-3 border-b border-ivory/10 pb-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold text-emerald-deep">
                <Icon name="spark" size={21} />
              </span>

              <div>
                <span className="block font-display text-xl text-ivory">
                  BLOOM AI
                </span>
                <span className="text-xs text-ivory/55">
                  Business discovery assistant
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={startNewChat}
                  disabled={loading}
                  className="rounded-full border border-ivory/20 px-3 py-1.5 text-xs font-medium text-ivory/80 transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
                >
                  New chat
                </button>
              )}

              <span className="rounded-full border border-green-300/30 bg-green-300/10 px-3 py-1.5 text-xs font-medium text-green-200">
                <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-green-400" />
                Online
              </span>
            </div>
          </div>

          {/* GUEST MODE */}
          <div className="mt-4 flex items-center justify-between rounded-lg border border-gold/20 bg-gold/5 px-3 py-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-ivory/75">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              Guest mode · No login required
            </span>

            <span className="text-xs text-gold">Free demo</span>
          </div>

          {/* CHAT MESSAGES */}
          <div
            ref={scrollRef}
            className="max-h-[28rem] space-y-5 overflow-y-auto pt-6 pr-1"
            aria-live="polite"
            aria-relevant="additions"
          >
            {/* INITIAL MESSAGE */}
            <div className="flex justify-start">
              <p className="max-w-[92%] rounded-2xl rounded-bl-md border border-ivory/15 px-4 py-3 text-sm leading-relaxed text-ivory/90">
                <span className="sr-only">BLOOM AI: </span>
                {INITIAL_GREETING}
              </p>
            </div>

            {/* SUGGESTED PROMPTS */}
            {messages.length === 0 && (
              <div className="space-y-3">
                <p className="text-xs font-medium text-ivory/55">
                  TRY ASKING ME
                </p>

                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={loading}
                      onClick={() => void sendQuery(prompt)}
                      className="rounded-full border border-gold/35 bg-gold/10 px-3 py-2 text-xs font-medium text-gold transition-colors hover:bg-gold/20 disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CONVERSATION */}
            {messages.map((turn, index) => (
              <div
                key={`${turn.from}-${index}`}
                className={cn(
                  "flex flex-col gap-2",
                  turn.from === "member" ? "items-end" : "items-start"
                )}
              >
                {/* MESSAGE BUBBLE */}
                <p
                  className={cn(
                    "max-w-[92%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed",
                    turn.from === "member"
                      ? "rounded-br-md bg-ivory text-emerald-deep"
                      : "rounded-bl-md border border-ivory/15 text-ivory/90"
                  )}
                >
                  <span className="sr-only">
                    {turn.from === "member" ? "You: " : "BLOOM AI: "}
                  </span>
                  {turn.text}
                </p>

                {/* BUSINESS CARDS */}
                {turn.businesses && turn.businesses.length > 0 && (
                  <div className="w-full space-y-3">
                    {turn.businesses.map((biz) => (
                      <div
                        key={biz.id}
                        className="rounded-xl border border-ivory/15 bg-ivory/5 p-4 text-sm text-ivory/90 transition-colors hover:border-gold/40"
                      >
                        {/* BUSINESS NAME */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-ivory">
                            {biz.business_name}
                          </span>

                          <span className="rounded-full bg-gold/15 px-2.5 py-1 text-xs font-medium text-gold">
                            {biz.account_type === "provider"
                              ? "Service Provider"
                              : "Business"}
                          </span>
                        </div>

                        {/* CATEGORY */}
                        <p className="mt-2 text-xs text-ivory/65">
                          {[biz.category, biz.subcategory, biz.city]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>

                        {/* DESCRIPTION */}
                        {biz.description && (
                          <p className="mt-2 text-xs leading-relaxed text-ivory/75">
                            {biz.description}
                          </p>
                        )}

                        {/* SERVICES */}
                        {biz.services && biz.services.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {biz.services.map((service) => (
                              <span
                                key={service}
                                className="rounded-md bg-ivory/10 px-2 py-1 text-xs text-ivory/85"
                              >
                                {service}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* ADDRESS */}
                        {biz.address && (
                          <p className="mt-3 flex items-center gap-1.5 text-xs text-ivory/70">
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="flex-none"
                              aria-hidden="true"
                            >
                              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            {biz.address}
                          </p>
                        )}

                        {/* CONTACT */}
                        {(biz.phone || biz.email) && (
                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-ivory/10 pt-3">
                            {biz.phone && (
                              <a
                                href={`tel:${biz.phone}`}
                                className="inline-flex items-center gap-1.5 text-xs text-gold hover:underline"
                              >
                                <svg
                                  width="13"
                                  height="13"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                                </svg>
                                {biz.phone}
                              </a>
                            )}

                            {biz.email && (
                              <a
                                href={`mailto:${biz.email}`}
                                className="inline-flex items-center gap-1.5 break-all text-xs text-gold hover:underline"
                              >
                                <svg
                                  width="13"
                                  height="13"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <rect width="20" height="16" x="2" y="4" rx="2" />
                                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                </svg>
                                {biz.email}
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* SHOW MORE */}
                {turn.from === "bloom" &&
                  turn.hasMore &&
                  index === messages.length - 1 && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void sendQuery("Show me more")}
                      className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold transition-colors hover:bg-gold/20 disabled:opacity-50"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14" />
                        <path d="M12 5v14" />
                      </svg>
                      Show more businesses
                    </button>
                  )}
              </div>
            ))}

            {/* LOADING */}
            {loading && (
              <div className="flex justify-start" role="status">
                <div className="flex items-center gap-3 rounded-2xl rounded-bl-md border border-ivory/15 px-4 py-3 text-sm text-ivory/75">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold [animation-delay:300ms]" />
                  </span>
                  BLOOM AI is thinking...
                </div>
              </div>
            )}
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div
              role="alert"
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/30 bg-red-950/40 px-3 py-3"
            >
              <p className="text-xs text-red-200">{error}</p>

              {failedQuery && (
                <button
                  type="button"
                  onClick={retryQuery}
                  disabled={loading}
                  className="rounded-full border border-red-300/30 px-3 py-1.5 text-xs font-medium text-red-100 hover:bg-red-400/10"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {/* INPUT */}
          <form
            onSubmit={onSubmit}
            className="mt-7 flex items-center gap-2 rounded-full border border-ivory/20 bg-ivory/5 px-4 py-2 transition-colors focus-within:border-gold/70"
          >
            <label htmlFor="bloom-ai-input" className="sr-only">
              Ask BLOOM AI
            </label>

            <input
              ref={inputRef}
              id="bloom-ai-input"
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask BLOOM AI anything..."
              maxLength={500}
              disabled={loading}
              autoComplete="off"
              className="w-full bg-transparent py-1.5 text-sm text-ivory placeholder:text-ivory/45 focus:outline-none disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 flex-none items-center justify-center rounded-full text-gold transition-colors hover:bg-ivory/10 disabled:opacity-40"
            >
              <Icon name="send" size={18} />
            </button>
          </form>

          {/* FOOTER */}
          <figcaption className="mt-4 text-center text-xs text-ivory/55">
            BLOOM AI · Powered by BloomBiz business discovery
          </figcaption>
        </figure>
      </Container>
    </section>
  );
}