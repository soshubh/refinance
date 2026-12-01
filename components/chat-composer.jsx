"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import VoiceModeIcon from "./voice-mode-icon";
import VoiceWaveform from "./voice-waveform";
import AttachmentPreview from "./attachment-preview";
const MAX_FILES = 5;
const MAX_BYTES = 25 * 1024 * 1024;
function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "plus" ? (
        <path d="M12 5v14M5 12h14" />
      ) : name === "mic" ? (
        <>
          <rect x="9" y="2" width="6" height="12" rx="3" />
          <path d="M6 10v2a6 6 0 0 0 12 0v-2M12 18v4M9 22h6" />
        </>
      ) : name === "stop" ? (
        <rect x="6" y="6" width="12" height="12" rx="2" />
      ) : (
        <path d="M12 19V5m-6 6 6-6 6 6" />
      )}
    </svg>
  );
}
export default function ChatComposer({
  onSend,
  onOpenVoice,
  disabled = false,
}) {
  const [input, setInput] = useState("");
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [transcribing, setTranscribing] = useState(null);
  const fileInput = useRef(null);
  const textarea = useRef(null);
  const composer = useRef(null);
  const composerFrame = useRef(null);
  const recognition = useRef(null);
  const pendingTranscript = useRef("");
  const request = useRef(null);
  useEffect(
    () => () => {
      recognition.current?.abort();
      request.current?.abort();
    },
    [],
  );
  useLayoutEffect(() => {
    if (!textarea.current) return;
    textarea.current.style.height = "auto";
    textarea.current.style.height = `${Math.min(textarea.current.scrollHeight, 180)}px`;
  }, [input, interim, listening]);
  useLayoutEffect(() => {
    const frame = composerFrame.current;
    const form = composer.current;
    if (!frame || !form) return;
    const borderHeight =
      parseFloat(getComputedStyle(frame).borderTopWidth) +
      parseFloat(getComputedStyle(frame).borderBottomWidth);
    let previousHeight = form.getBoundingClientRect().height + borderHeight;
    let animation;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new ResizeObserver(() => {
      const nextHeight = form.getBoundingClientRect().height + borderHeight;
      if (Math.abs(nextHeight - previousHeight) < 1) return;
      const fromHeight =
        animation?.playState === "running"
          ? frame.getBoundingClientRect().height
          : previousHeight;
      previousHeight = nextHeight;
      animation?.cancel();
      if (!reducedMotion.matches) {
        animation = frame.animate(
          [{ height: `${fromHeight}px` }, { height: `${nextHeight}px` }],
          {
            duration: 260,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          },
        );
      }
    });
    observer.observe(form);
    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, []);
  function addFiles(event) {
    setError("");
    const selected = Array.from(event.target.files || []);
    const accepted = [];
    const problems = [];
    for (const file of selected) {
      if (!file.size) {
        problems.push(`${file.name} is empty.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        problems.push(`${file.name} exceeds 25 MB.`);
        continue;
      }
      if (files.length + accepted.length >= MAX_FILES) {
        problems.push("Attach up to 5 files per message.");
        break;
      }
      accepted.push({ id: crypto.randomUUID(), file });
    }
    setFiles((current) => [...current, ...accepted]);
    setError(problems.join(" "));
    event.target.value = "";
  }
  function toggleMicrophone() {
    if (recognition.current) {
      recognition.current.stop();
      return;
    }
    setError("");
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError(
        "Live dictation is not supported in this browser. Try Chrome or Edge, or attach an audio file.",
      );
      return;
    }
    const engine = new SpeechRecognition();
    engine.lang = navigator.language || "en-US";
    engine.continuous = true;
    engine.interimResults = true;
    engine.onresult = (event) => {
      let finalText = "";
      let partial = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal)
          finalText += event.results[i][0].transcript + " ";
        else partial += event.results[i][0].transcript;
      }
      if (finalText)
        setInput((current) => `${current.trim()} ${finalText}`.trim());
      pendingTranscript.current = partial;
      setInterim(partial);
    };
    engine.onerror = (event) => {
      setError(
        event.error === "not-allowed"
          ? "Microphone access was denied. Allow it in your browser to dictate."
          : event.error === "no-speech"
            ? "No speech detected. Try the microphone again."
            : "Dictation stopped. Check your microphone and connection, then try again.",
      );
    };
    engine.onend = () => {
      recognition.current = null;
      setListening(false);
      const remaining = pendingTranscript.current;
      if (remaining)
        setInput((current) => `${current.trim()} ${remaining}`.trim());
      pendingTranscript.current = "";
      setInterim("");
    };
    recognition.current = engine;
    try {
      engine.start();
      setListening(true);
    } catch {
      recognition.current = null;
      setError("Could not start dictation. Please try again.");
    }
  }
  async function transcribe(item) {
    setError("");
    setTranscribing(item.id);
    const controller = new AbortController();
    request.current = controller;
    try {
      const body = new FormData();
      body.append("file", item.file);
      const response = await fetch("/api/transcribe", {
        method: "POST",
        body,
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not transcribe this file.");
      setInput((current) => `${current.trim()}\n${result.text}`.trim());
      textarea.current?.focus();
    } catch (cause) {
      if (cause.name !== "AbortError") setError(cause.message);
    } finally {
      request.current = null;
      setTranscribing(null);
    }
  }
  function send() {
    if (
      disabled ||
      listening ||
      transcribing ||
      (!input.trim() && !files.length)
    )
      return;
    onSend(input.trim(), files);
    setInput("");
    setFiles([]);
    setError("");
    textarea.current?.focus();
  }
  return (
    <div className="chat-composer-wrap">
      {files.length > 0 && (
        <ul className="composer-attachments">
          {files.map((item) => (
            <li key={item.id}>
              <AttachmentPreview file={item.file} />
              <button
                type="button"
                className="attachment-remove"
                aria-label={`Remove ${item.file.name}`}
                disabled={disabled || !!transcribing}
                onClick={() =>
                  setFiles((current) =>
                    current.filter((file) => file.id !== item.id),
                  )
                }
              >
                ×
              </button>
              {(item.file.type.startsWith("audio/") ||
                /\.(mp3|mp4|mpeg|mpga|m4a|wav|webm|ogg|flac)$/i.test(
                  item.file.name,
                )) && (
                <button
                  type="button"
                  className="attachment-transcribe"
                  disabled={!!transcribing || listening}
                  onClick={() => transcribe(item)}
                >
                  {transcribing === item.id
                    ? "Transcribing…"
                    : "Transcribe audio"}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p className="composer-error" role="alert">
          {error}
        </p>
      )}
      <div className="composer-size-frame" ref={composerFrame}>
        <form
          ref={composer}
          className={`chat-composer${listening ? (input.trim() || interim.trim() ? " is-dictating" : " is-awaiting-speech") : ""}`}
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          <input
            ref={fileInput}
            className="visually-hidden"
            type="file"
            multiple
            tabIndex={-1}
            aria-label="Choose attachments"
            onChange={addFiles}
          />
          <label className="visually-hidden" htmlFor="message">
            Your message
          </label>
          <textarea
            ref={textarea}
            id="message"
            rows={1}
            placeholder="Ask about your student loan…"
            value={[input, interim].filter(Boolean).join(" ")}
            readOnly={listening || disabled}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                send();
              }
            }}
          />
          <div className="composer-toolbar">
            {listening && <VoiceWaveform />}
            <button
              type="button"
              className={`composer-icon-button ${listening ? "is-listening" : ""}`}
              aria-label={
                listening ? "Stop dictation" : "Start voice dictation"
              }
              aria-pressed={listening}
              disabled={disabled || !!transcribing}
              onClick={toggleMicrophone}
            >
              <Icon name="mic" />
            </button>
            {((!listening && onOpenVoice) ||
              input.trim() ||
              files.length > 0) && (
              <button
                className={`button primary composer-primary-action${input.trim() || files.length ? " is-send" : " is-voice"}`}
                type={input.trim() || files.length ? "submit" : "button"}
                aria-label={
                  input.trim() || files.length
                    ? "Send message"
                    : "Start voice conversation"
                }
                disabled={
                  disabled ||
                  !!transcribing ||
                  (listening && !!(input.trim() || files.length))
                }
                onClick={input.trim() || files.length ? undefined : onOpenVoice}
              >
                <span
                  className="composer-action-icon composer-action-voice"
                  aria-hidden="true"
                >
                  <VoiceModeIcon />
                </span>
                <span
                  className="composer-action-icon composer-action-send"
                  aria-hidden="true"
                >
                  <Icon name="send" />
                </span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
