import { useEffect, useState } from "react";

/**
 * Minimal hash router. Keeps the project dependency-free and works on any
 * static host. Swap for react-router when nested routes are needed.
 *
 * Supported forms:
 *   #/login, #/register, #/register?type=provider, #/privacy, #/terms -> pages
 *   #capabilities                                                      -> in-page anchor on home
 */
export type Route = "/" | "/login" | "/register" | "/privacy" | "/terms";

const VALID: Route[] = ["/", "/login", "/register", "/privacy", "/terms"];

interface RouteState {
  route: Route;
  anchor: string | null;
  params: URLSearchParams;
}

function parse(hash: string): RouteState {
  const raw = hash.replace(/^#/, "");
  const [path, query = ""] = raw.split("?");
  const params = new URLSearchParams(query);
  if (VALID.includes(path as Route)) return { route: path as Route, anchor: null, params };
  if (path.startsWith("/")) return { route: "/", anchor: null, params };
  return { route: "/", anchor: path || null, params };
}

export function useRoute(): RouteState {
  const [state, setState] = useState(() => parse(window.location.hash));

  useEffect(() => {
    const onChange = () => setState(parse(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return state;
}

export function navigate(to: string) {
  window.location.hash = to;
}