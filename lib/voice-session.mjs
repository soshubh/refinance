// Browser voice turn controller; dependencies are injected for testing.
export function createVoiceSession({
  Recognition,
  synthesis,
  Utterance,
  onTurn,
  onState,
  lang = "en-US",
}) {
  let disposed = false,
    paused = false,
    engine = null,
    utterance = null,
    phase = "idle",
    generation = 0;
  function update(next, extra = {}) {
    phase = next;
    if (!disposed) onState({ phase: next, ...extra });
  }
  function detachRecognition() {
    if (engine) {
      const current = engine;
      engine = null;
      current.onend = null;
      current.onresult = null;
      current.onerror = null;
      current.abort();
    }
  }
  function listen() {
    if (disposed || paused) return;
    if (!Recognition || !synthesis || !Utterance) {
      update("error", {
        error:
          "Voice conversation is not supported in this browser. You can use text chat instead.",
      });
      return;
    }
    detachRecognition();
    const current = new Recognition();
    engine = current;
    let transcript = "",
      failed = false,
      ended = false;
    current.lang = lang;
    current.continuous = false;
    current.interimResults = true;
    current.onresult = (event) => {
      transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(" ")
        .trim();
      update("listening", { transcript });
    };
    current.onerror = (event) => {
      failed = true;
      if (disposed || paused) return;
      update("error", {
        error:
          event.error === "not-allowed"
            ? "Allow microphone access in your browser to start voice conversation."
            : event.error === "no-speech"
              ? "I didn’t catch that. Tap Try again when you’re ready."
              : "The microphone connection stopped. Please try again.",
      });
    };
    current.onend = () => {
      if (ended) return;
      ended = true;
      if (engine === current) engine = null;
      if (disposed || paused || failed) return;
      if (transcript) submit(transcript);
      else update("idle");
    };
    try {
      current.start();
      update("listening", { transcript: "", reply: "", error: "" });
    } catch {
      engine = null;
      update("error", {
        error: "Could not start the microphone. Please try again.",
      });
    }
  }
  async function submit(text) {
    const turn = ++generation;
    update("thinking", { transcript: text, error: "" });
    try {
      const result = await onTurn(text);
      if (disposed || turn !== generation) return;
      if (!result?.reply)
        throw new Error(
          "Could not get a reply. Please check the chat and try again.",
        );
      if (paused) {
        update("paused", { reply: result.reply });
        return;
      }
      utterance = new Utterance(result.reply);
      utterance.lang = lang;
      utterance.rate = 1;
      utterance.onend = () => {
        utterance = null;
        if (!disposed && !paused && turn === generation) listen();
      };
      utterance.onerror = (event) => {
        if (
          !disposed &&
          !paused &&
          turn === generation &&
          event.error !== "interrupted" &&
          event.error !== "canceled"
        )
          update("error", {
            error: "Audio playback stopped. You can read the response in chat.",
            reply: result.reply,
          });
      };
      update("speaking", { reply: result.reply });
      synthesis.speak(utterance);
    } catch (error) {
      if (!disposed && turn === generation)
        update("error", { error: error.message });
    }
  }
  return {
    start: listen,
    pause() {
      paused = true;
      generation++;
      detachRecognition();
      synthesis?.cancel();
      update("paused");
    },
    resume() {
      if (disposed) return;
      paused = false;
      if (phase === "thinking") return;
      listen();
    },
    interrupt() {
      if (disposed || phase !== "speaking") return;
      generation++;
      synthesis.cancel();
      utterance = null;
      listen();
    },
    dispose() {
      disposed = true;
      generation++;
      detachRecognition();
      if (utterance) {
        utterance.onend = null;
        utterance.onerror = null;
      }
      synthesis?.cancel();
      utterance = null;
    },
  };
}
