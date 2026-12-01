// Server-only credentials. Never import this module into a client component.
let nextKey = 0;
const cooldowns = new Map();
export function groqKeys() {
  return [
    ...new Set(
      [
        process.env.GROQ_API_KEY,
        ...(process.env.GROQ_API_KEYS || "").split(/[\s,;]+/),
      ]
        .map((key) => key?.trim())
        .filter(Boolean),
    ),
  ];
}
export async function groqFetch(url, options) {
  const keys = groqKeys();
  if (!keys.length) return new Response(null, { status: 503 });
  const start = nextKey++ % keys.length;
  const signal = options.signal || AbortSignal.timeout(60000);
  let lastResponse;
  let lastError;
  for (let offset = 0; offset < keys.length; offset++) {
    const key = keys[(start + offset) % keys.length];
    if ((cooldowns.get(key) || 0) > Date.now()) continue;
    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${key}`);
    let response;
    try {
      response = await fetch(url, { ...options, headers, signal });
    } catch (error) {
      if (signal.aborted) throw error;
      lastError = error;
      continue;
    }
    let code;
    if (!response.ok) {
      try {
        code = (await response.clone().json()).error?.code;
      } catch {
        /* Non-JSON provider failure. */
      }
    }
    const retryable =
      [401, 403, 408, 429].includes(response.status) ||
      response.status >= 500 ||
      (response.status === 400 && code === "json_validate_failed");
    if (!retryable) return response;
    if (response.status === 429) {
      const raw = response.headers.get("retry-after");
      const seconds = Number(raw);
      const delay =
        seconds > 0
          ? seconds * 1000
          : Math.max(0, Date.parse(raw) - Date.now()) || 30000;
      cooldowns.set(key, Date.now() + delay);
    }
    // Keep the final response body available for safe diagnostics in the caller.
    if (lastResponse) await lastResponse.body?.cancel();
    lastResponse = response;
  }
  if (lastResponse) return lastResponse;
  if (lastError) throw lastError;
  const remaining = keys.map((key) =>
    Math.max(0, (cooldowns.get(key) || 0) - Date.now()),
  );
  return new Response(null, {
    status: 429,
    headers: {
      "Retry-After": String(
        Math.max(1, Math.ceil(Math.min(...remaining) / 1000)),
      ),
    },
  });
}
