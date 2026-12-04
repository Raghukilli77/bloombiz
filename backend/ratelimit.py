"""Small sliding-window rate limiter with bounded memory and proxy-aware client IPs."""
from __future__ import annotations

import time
from collections import deque
from typing import Mapping


class RateLimiter:
    def __init__(self, max_requests: int, window_sec: float, max_keys: int = 10_000) -> None:
        self.max_requests = max_requests
        self.window_sec = window_sec
        self.max_keys = max_keys
        self._buckets: dict[str, deque[float]] = {}

    def _prune(self, now: float) -> None:
        stale = [k for k, b in self._buckets.items() if not b or now - b[-1] > self.window_sec]
        for key in stale:
            del self._buckets[key]
        # Hard cap: drop the oldest-active keys if an attacker rotates identities.
        if len(self._buckets) > self.max_keys:
            ordered = sorted(self._buckets, key=lambda k: self._buckets[k][-1])
            for key in ordered[: len(self._buckets) - self.max_keys]:
                del self._buckets[key]

    def allow(self, key: str, now: float | None = None) -> bool:
        now = time.monotonic() if now is None else now
        if len(self._buckets) >= self.max_keys:
            self._prune(now)
        bucket = self._buckets.setdefault(key, deque())
        while bucket and now - bucket[0] > self.window_sec:
            bucket.popleft()
        if len(bucket) >= self.max_requests:
            return False
        bucket.append(now)
        return True


def client_ip(headers: Mapping[str, str], peer: str | None, trust_proxy: bool) -> str:
    """Return the caller's IP. X-Forwarded-For is honoured only when TRUST_PROXY is on."""
    if trust_proxy:
        forwarded = headers.get("x-forwarded-for", "")
        first = forwarded.split(",")[0].strip()
        if first:
            return first
    return peer or "unknown"
