import { groqKeys, groqFetch } from "../../../lib/groq-server.mjs";
export const runtime = "nodejs";
export async function POST(request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return Response.json({ error: "Invalid request origin." }, { status: 403 });
  if (!groqKeys().length)
    return Response.json(
      {
        error:
          "Audio-file transcription is not connected yet. Configure GROQ_API_KEY on the server, or use the microphone for live dictation.",
      },
      { status: 503 },
    );
  const maxBytes = 25 * 1024 * 1024;
  if (Number(request.headers.get("content-length")) > maxBytes + 65536)
    return Response.json(
      { error: "Audio files must be 25 MB or smaller." },
      { status: 413 },
    );
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (
      !(file instanceof File) ||
      !file.size ||
      file.size > maxBytes ||
      !/\.(mp3|mp4|mpeg|mpga|m4a|wav|webm|ogg|flac)$/i.test(file.name)
    )
      return Response.json(
        {
          error:
            "Choose a supported audio file up to 25 MB: MP3, MP4, M4A, WAV, WebM, OGG or FLAC.",
        },
        { status: 400 },
      );
    const body = new FormData();
    body.append("file", file);
    body.append(
      "model",
      process.env.GROQ_TRANSCRIPTION_MODEL || "whisper-large-v3-turbo",
    );
    const response = await groqFetch(
      "https://api.groq.com/openai/v1/audio/transcriptions",
      {
        method: "POST",
        body,
        signal: AbortSignal.timeout(120000),
      },
    );
    if (!response.ok)
      return Response.json(
        {
          error:
            response.status === 429
              ? "Transcription is busy or out of quota. Please try again later."
              : "Could not transcribe this audio. Check the file and server transcription configuration.",
        },
        { status: 502 },
      );
    const result = await response.json();
    if (!result.text?.trim())
      return Response.json(
        { error: "No speech was found in this audio." },
        { status: 422 },
      );
    return Response.json(
      { text: result.text },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { error: "Transcription failed. Please try a shorter audio file." },
      { status: 502 },
    );
  }
}
