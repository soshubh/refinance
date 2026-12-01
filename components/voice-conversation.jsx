"use client";
import { useEffect, useRef, useState } from "react";
import { createVoiceSession } from "../lib/voice-session.mjs";
import VoiceWaveform from "./voice-waveform";
import VoiceModeIcon from "./voice-mode-icon";
const LABELS = {
  idle: "Ready when you are",
  listening: "Listening…",
  thinking: "Thinking…",
  speaking: "Speaking…",
  paused: "Microphone paused",
  error: "Let’s try that again",
};
export default function VoiceConversation({ onSend, onClose }) {
  const dialog = useRef(null),
    session = useRef(null),
    latestSend = useRef(onSend);
  latestSend.current = onSend;
  const [state, setState] = useState({
    phase: "idle",
    transcript: "",
    reply: "",
    error: "",
  });
  useEffect(() => {
    dialog.current.showModal();
    session.current = createVoiceSession({
      Recognition: window.SpeechRecognition || window.webkitSpeechRecognition,
      synthesis: window.speechSynthesis,
      Utterance: window.SpeechSynthesisUtterance,
      lang: navigator.language || "en-US",
      onTurn: (text) => latestSend.current(text),
      onState: (update) => setState((current) => ({ ...current, ...update })),
    });
    session.current.start();
    return () => session.current?.dispose();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="voice-conversation-dialog"
      aria-labelledby="voice-conversation-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="voice-conversation-header">
        <h2 id="voice-conversation-title">Voice conversation</h2>
        <button
          className="composer-icon-button"
          aria-label="End voice conversation"
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <div
        className={`voice-conversation-orb ${state.phase}`}
        aria-hidden="true"
      >
        <VoiceModeIcon />
      </div>
      <p className="voice-conversation-status" role="status">
        {LABELS[state.phase]}
      </p>
      <div className="voice-conversation-transcript">
        {state.transcript && (
          <p className="voice-user-transcript">{state.transcript}</p>
        )}
        {state.reply && <p>{state.reply}</p>}
        {state.phase === "listening" && <VoiceWaveform />}
        {state.error && (
          <p className="composer-error" role="alert">
            {state.error}
          </p>
        )}
      </div>
      <div className="voice-conversation-controls">
        {state.phase === "speaking" ? (
          <button
            className="button"
            onClick={() => session.current.interrupt()}
          >
            Interrupt and speak
          </button>
        ) : ["idle", "error"].includes(state.phase) ? (
          <button
            className="button primary"
            onClick={() => session.current.resume()}
          >
            {state.phase === "error" ? "Try again" : "Start speaking"}
          </button>
        ) : (
          <button
            className="button"
            disabled={state.phase === "thinking"}
            onClick={() =>
              state.phase === "paused"
                ? session.current.resume()
                : session.current.pause()
            }
          >
            {state.phase === "paused"
              ? "Resume microphone"
              : "Pause microphone"}
          </button>
        )}
        <button className="button" onClick={onClose}>
          End conversation
        </button>
      </div>
      <p className="voice-conversation-note">
        Your conversation also appears in chat. Stop speaking to send your turn.
      </p>
    </dialog>
  );
}
