"use client";
import { useEffect, useRef, useState } from "react";

export default function VoiceWaveform() {
  const canvas = useRef(null);
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let disposed = false;
    let stream;
    let context;
    let frame;
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (disposed) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        context = new AudioContext();
        await context.resume();
        if (disposed) {
          context.close();
          return;
        }
        const analyser = context.createAnalyser();
        analyser.fftSize = 2048;
        context.createMediaStreamSource(stream).connect(analyser);
        const samples = new Uint8Array(analyser.fftSize);
        setAvailable(true);
        const history = [];
        let previous = 0;
        let smoothedLevel = 0;
        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        const interval = reducedMotion ? 120 : 60;
        function draw(time) {
          if (disposed) return;
          if (time - previous >= interval && canvas.current) {
            previous = time;
            analyser.getByteTimeDomainData(samples);
            let energy = 0;
            for (const sample of samples) energy += ((sample - 128) / 128) ** 2;
            const level = Math.sqrt(energy / samples.length);
            // A fast attack and slower release follow speech without flicker.
            const target = Math.max(0, level - 0.008);
            smoothedLevel +=
              (target - smoothedLevel) * (target > smoothedLevel ? 0.85 : 0.4);
            history.push(Math.min(1, smoothedLevel * 9));
            const element = canvas.current;
            const width = element.clientWidth;
            const height = element.clientHeight;
            const ratio = window.devicePixelRatio || 1;
            const capacity = Math.max(1, Math.floor(width / 6));
            if (history.length > capacity)
              history.splice(0, history.length - capacity);
            if (
              element.width !== Math.round(width * ratio) ||
              element.height !== Math.round(height * ratio)
            ) {
              element.width = Math.round(width * ratio);
              element.height = Math.round(height * ratio);
            }
            const painter = element.getContext("2d");
            if (painter) {
              painter.setTransform(ratio, 0, 0, ratio, 0, 0);
              painter.clearRect(0, 0, width, height);
              painter.strokeStyle = getComputedStyle(element).color;
              painter.lineWidth = 2.5;
              painter.lineCap = "round";
              // Each bar is a past moment, written left to right, then scrolled.
              for (let index = 0; index < capacity; index++) {
                const amplitude = history[index] || 0;
                const barHeight = Math.max(2.5, amplitude * (height - 6));
                const x = index * 6 + 2;
                painter.globalAlpha = index < history.length ? 0.8 : 0.25;
                painter.beginPath();
                painter.moveTo(x, (height - barHeight) / 2);
                painter.lineTo(x, (height + barHeight) / 2);
                painter.stroke();
              }
            }
          }
          frame = requestAnimationFrame(draw);
        }
        frame = requestAnimationFrame(draw);
      } catch {
        stream?.getTracks().forEach((track) => track.stop());
        if (context && context.state !== "closed") context.close();
        // Dictation can continue even when a separate visualiser stream is unavailable.
      }
    }
    start();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      if (context && context.state !== "closed") context.close();
    };
  }, []);
  return (
    <div
      className="voice-waveform"
      role="status"
      aria-label="Listening. Speak to add to your message."
    >
      {available ? (
        <canvas
          ref={canvas}
          className="voice-waveform-canvas"
          aria-hidden="true"
        />
      ) : (
        <span className="voice-waveform-status">Listening…</span>
      )}
    </div>
  );
}
