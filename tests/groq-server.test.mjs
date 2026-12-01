import test from "node:test";
import assert from "node:assert/strict";
import { groqKeys, groqFetch } from "../lib/groq-server.mjs";
test("key pool deduplicates, rotates and falls back on rate limits without retrying bad requests", async () => {
  const originalKey = process.env.GROQ_API_KEY,
    originalPool = process.env.GROQ_API_KEYS,
    originalFetch = globalThis.fetch;
  try {
    process.env.GROQ_API_KEY = "test-a";
    process.env.GROQ_API_KEYS = "test-a, test-b";
    assert.deepEqual(groqKeys(), ["test-a", "test-b"]);
    const seen = [];
    globalThis.fetch = async (_url, options) => {
      seen.push(options.headers.get("Authorization"));
      return seen.length === 1
        ? new Response(null, { status: 429, headers: { "Retry-After": "10" } })
        : Response.json({ ok: true });
    };
    assert.equal(
      (
        await groqFetch("https://api.groq.com/test", {
          method: "POST",
          body: "{}",
        })
      ).status,
      200,
    );
    assert.equal(seen.length, 2);
    assert.notEqual(seen[0], seen[1]);
    globalThis.fetch = async () => new Response(null, { status: 400 });
    assert.equal(
      (await groqFetch("https://api.groq.com/test", {})).status,
      400,
    );
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = originalKey;
    if (originalPool === undefined) delete process.env.GROQ_API_KEYS;
    else process.env.GROQ_API_KEYS = originalPool;
  }
});

test("fallback retries rejected keys, provider failures, network failures and generation failures", async () => {
  const original = {
    key: process.env.GROQ_API_KEY,
    pool: process.env.GROQ_API_KEYS,
    fetch: globalThis.fetch,
  };
  try {
    for (const failure of [401, 403, 503, "network", "generation"]) {
      process.env.GROQ_API_KEY = `fallback-${failure}-a`;
      process.env.GROQ_API_KEYS = `fallback-${failure}-b`;
      let calls = 0;
      globalThis.fetch = async () => {
        if (++calls > 1) return Response.json({ ok: true });
        if (failure === "network") throw new TypeError("fetch failed");
        return failure === "generation"
          ? Response.json(
              { error: { code: "json_validate_failed" } },
              { status: 400 },
            )
          : new Response(null, { status: failure });
      };
      assert.equal(
        (await groqFetch("https://api.groq.com/test", {})).status,
        200,
      );
      assert.equal(calls, 2);
    }
  } finally {
    globalThis.fetch = original.fetch;
    if (original.key === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = original.key;
    if (original.pool === undefined) delete process.env.GROQ_API_KEYS;
    else process.env.GROQ_API_KEYS = original.pool;
  }
});
