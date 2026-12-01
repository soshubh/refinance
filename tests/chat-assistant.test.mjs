import test from "node:test";
import assert from "node:assert/strict";
import {
  EMPTY_PROFILE,
  cleanProfile,
  buildCard,
  ASSISTANT_SCHEMA,
} from "../lib/chat-assistant.mjs";
import { POST } from "../app/api/chat/route.js";
test("profile starts unknown and rejects invalid financial values", () => {
  assert.ok(Object.values(EMPTY_PROFILE).every((value) => value === null));
  const result = cleanProfile({
    citizenship: "India",
    residence: "United States",
    balance: -40,
    rate: 90,
    months: 3.5,
    currency: "EUR",
    secret: "ignore",
  });
  assert.equal(result.citizenship, "India");
  assert.equal(result.residence, "United States");
  assert.equal(result.visa, null);
  assert.equal(result.rate, null);
  assert.equal(result.months, null);
  assert.equal(result.balance, null);
  assert.equal(result.currency, null);
  assert.ok(!("secret" in result));
});
test("comparison cards require complete current terms and valid explicit new terms", () => {
  const profile = cleanProfile({
    balance: 4000000,
    rate: 12,
    months: 84,
    currency: "INR",
  });
  assert.equal(
    buildCard("savings", EMPTY_PROFILE, { rate: 8, months: 84, fee: 0 }),
    null,
  );
  assert.equal(buildCard("savings", profile, null), null);
  assert.equal(
    buildCard("savings", profile, { rate: 8, months: 0, fee: 0 }),
    null,
  );
  const card = buildCard("savings", profile, { rate: 8, months: 84, fee: 300 });
  assert.equal(card.type, "savings");
  assert.ok(card.result.saving > 0);
  assert.equal(card.result.fees, 300);
});
test("API sends history and profile to the model and returns validated contextual cards", async () => {
  const originalKey = process.env.GROQ_API_KEY;
  const originalFetch = globalThis.fetch;
  const makeRequest = () =>
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profile: { balance: 4000000 },
        messages: [
          {
            role: "user",
            text: "Actually the remaining term is 84 months, at 12% in INR.",
          },
        ],
      }),
    });
  try {
    delete process.env.GROQ_API_KEY;
    assert.equal((await POST(makeRequest())).status, 503);
    process.env.GROQ_API_KEY = "test-only-placeholder";
    globalThis.fetch = async (_url, options) => {
      const body = JSON.parse(options.body);
      assert.equal(_url, "https://api.groq.com/openai/v1/chat/completions");
      assert.equal(body.response_format.json_schema.strict, true);
      assert.deepEqual(
        body.response_format.json_schema.schema,
        ASSISTANT_SCHEMA,
      );
      assert.equal(
        body.messages.at(-1).content,
        "Actually the remaining term is 84 months, at 12% in INR.",
      );
      return Response.json({
        choices: [
          {
            finish_reason: "stop",
            message: {
              content: JSON.stringify({
                reply: "Updated. Would you like to review your loan details?",
                profile: {
                  ...EMPTY_PROFILE,
                  balance: 4000000,
                  rate: 12,
                  months: 84,
                  currency: "INR",
                },
                suggestions: ["Review my details"],
                card: "summary",
                scenario: null,
              }),
            },
          },
        ],
      });
    };
    const response = await POST(makeRequest());
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.profile.balance, 4000000);
    assert.equal(result.profile.months, 84);
    assert.equal(result.card, null); // Unrequested summaries remain hidden.
    globalThis.fetch = async () => Response.json({}, { status: 429 });
    assert.equal((await POST(makeRequest())).status, 429);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = originalKey;
  }
});

test("explicit profile requests render captured details without a model request", async () => {
  const previousKey = process.env.GROQ_API_KEY;
  const originalFetch = globalThis.fetch;
  try {
    process.env.GROQ_API_KEY = "test-only-profile";
    globalThis.fetch = async () => {
      throw new Error("Profile rendering must not call the provider");
    };
    const response = await POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: { balance: 600000, currency: "INR", months: 20, rate: 12 },
          messages: [{ role: "user", text: "show my profile" }],
        }),
      }),
    );
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.card.type, "summary");
    assert.equal(result.card.profile.balance, 600000);
  } finally {
    globalThis.fetch = originalFetch;
    if (previousKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = previousKey;
  }
});

test("guided intake continues after acknowledgement and retains previously captured details", async () => {
  const key = process.env.GROQ_API_KEY, pool = process.env.GROQ_API_KEYS, originalFetch = globalThis.fetch;
  try {
    process.env.GROQ_API_KEY = 'intake-test'; delete process.env.GROQ_API_KEYS;
    globalThis.fetch = async () => Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({reply:'Got it, you are currently not employed.',profile:{employment:'Unemployed'},card:'none',suggestions:[],scenario:null})}}]});
    const response = await POST(new Request('http://localhost/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({profile:{residence:'India',citizenship:'India'},messages:[{role:'user',text:'Check my eligibility'},{role:'assistant',text:'What is your employment status?'},{role:'user',text:'I am unemployed'}]})}));
    assert.equal(response.status,200);
    const result = await response.json();
    assert.equal(result.profile.residence,'India');
    assert.equal(result.profile.employment,'Unemployed');
    assert.match(result.reply,/university/);
  } finally {
    globalThis.fetch = originalFetch;
    if (key === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = key;
    if (pool === undefined) delete process.env.GROQ_API_KEYS; else process.env.GROQ_API_KEYS = pool;
  }
});
