import test from "node:test";
import assert from "node:assert/strict";
import { POST } from "../app/api/transcribe/route.js";
function upload(name = "sample.wav", content = "test audio") {
  const body = new FormData();
  body.append("file", new File([content], name, { type: "audio/wav" }));
  return new Request("http://localhost/api/transcribe", {
    method: "POST",
    body,
  });
}
test("transcription configuration, validation and provider handling", async () => {
  const originalKey = process.env.GROQ_API_KEY;
  const originalFetch = globalThis.fetch;
  try {
    delete process.env.GROQ_API_KEY;
    assert.equal((await POST(upload())).status, 503);
    process.env.GROQ_API_KEY = "test-only-placeholder";
    assert.equal((await POST(upload("document.pdf"))).status, 400);
    assert.equal((await POST(upload("empty.wav", ""))).status, 400);
    const foreign = new Request("http://localhost/api/transcribe", {
      method: "POST",
      headers: { origin: "https://other.example" },
    });
    assert.equal((await POST(foreign)).status, 403);
    globalThis.fetch = async (_url, options) => {
      assert.equal(options.body.get("file").name, "sample.wav");
      return Response.json({ text: "My current loan rate is ten percent." });
    };
    const response = await POST(upload());
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      text: "My current loan rate is ten percent.",
    });
    globalThis.fetch = async () =>
      Response.json({ error: "quota" }, { status: 429 });
    assert.equal((await POST(upload())).status, 502);
    process.env.GROQ_API_KEY = "fresh-key-after-cooldown";
    globalThis.fetch = async () => Response.json({ text: "" });
    assert.equal((await POST(upload())).status, 422);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = originalKey;
  }
});
