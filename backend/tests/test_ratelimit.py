from ratelimit import RateLimiter, client_ip


def test_blocks_after_limit_and_recovers():
    rl = RateLimiter(2, 10)
    assert rl.allow("a", now=0) and rl.allow("a", now=1)
    assert not rl.allow("a", now=2)
    assert rl.allow("a", now=11.5)


def test_keys_are_independent():
    rl = RateLimiter(1, 10)
    assert rl.allow("a", now=0) and rl.allow("b", now=0)


def test_memory_is_bounded():
    rl = RateLimiter(1, 1000, max_keys=50)
    for i in range(500):
        rl.allow(f"ip{i}", now=float(i))
    assert len(rl._buckets) <= 51


def test_forwarded_header_only_trusted_when_enabled():
    headers = {"x-forwarded-for": "1.2.3.4, 10.0.0.1"}
    assert client_ip(headers, "10.0.0.1", trust_proxy=True) == "1.2.3.4"
    assert client_ip(headers, "10.0.0.1", trust_proxy=False) == "10.0.0.1"
    assert client_ip({}, None, trust_proxy=False) == "unknown"
