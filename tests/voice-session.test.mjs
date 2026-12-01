import test from "node:test";
import assert from "node:assert/strict";
import { createVoiceSession } from "../lib/voice-session.mjs";
function harness(
  onTurn = async () => ({ reply: "How much is left on your loan?" }),
) {
  const engines = [],
    spoken = [],
    states = [];
  class Recognition {
    constructor() {
      engines.push(this);
    }
    start() {
      this.started = true;
    }
    abort() {
      this.aborted = true;
    }
  }
  class Utterance {
    constructor(text) {
      this.text = text;
    }
  }
  const synthesis = {
    speak: (utterance) => spoken.push(utterance),
    cancel() {
      this.cancelled = true;
    },
  };
  const session = createVoiceSession({
    Recognition,
    Utterance,
    synthesis,
    onTurn,
    onState: (state) => states.push(state),
  });
  return { session, engines, spoken, states, synthesis };
}
const settle = async () => {
  await Promise.resolve();
  await Promise.resolve();
};
test("voice mode sends one transcript, speaks the reply, then resumes listening", async () => {
  const turns = [];
  const h = harness(async (text) => {
    turns.push(text);
    return { reply: "How much is left on your loan?" };
  });
  h.session.start();
  assert.equal(h.engines.length, 1);
  assert.equal(h.states.at(-1).phase, "listening");
  h.engines[0].onresult({
    results: [[{ transcript: "I want to refinance my loan." }]],
  });
  const end = h.engines[0].onend;
  end();
  end();
  await settle();
  assert.deepEqual(turns, ["I want to refinance my loan."]);
  assert.equal(h.spoken[0].text, "How much is left on your loan?");
  assert.equal(h.states.at(-1).phase, "speaking");
  assert.equal(h.engines.length, 1);
  h.spoken[0].onend();
  assert.equal(h.engines.length, 2);
  assert.equal(h.states.at(-1).phase, "listening");
  h.session.dispose();
  assert.ok(h.engines[1].aborted);
  assert.ok(h.synthesis.cancelled);
});
test("ending during an assistant request prevents late audio playback", async () => {
  let resolve;
  const h = harness(
    () =>
      new Promise((done) => {
        resolve = done;
      }),
  );
  h.session.start();
  h.engines[0].onresult({ results: [[{ transcript: "Hello" }]] });
  h.engines[0].onend();
  h.session.dispose();
  resolve({ reply: "Late response" });
  await settle();
  assert.equal(h.spoken.length, 0);
});
test("pause stops microphone, resume creates a fresh listening turn", () => {
  const h = harness();
  h.session.start();
  h.session.pause();
  assert.ok(h.engines[0].aborted);
  assert.equal(h.states.at(-1).phase, "paused");
  h.session.resume();
  assert.equal(h.engines.length, 2);
  h.session.dispose();
});
test("unsupported browser and denied microphone report errors without sending messages", () => {
  const states = [];
  const session = createVoiceSession({
    onState: (state) => states.push(state),
  });
  session.start();
  assert.equal(states.at(-1).phase, "error");
  session.dispose();
  const h = harness();
  h.session.start();
  h.engines[0].onerror({ error: "not-allowed" });
  assert.equal(h.states.at(-1).phase, "error");
  assert.match(h.states.at(-1).error, /Allow microphone/);
  h.session.dispose();
});
