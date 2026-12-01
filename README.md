# GradRight Refinance

Next.js App Router application. Requires Node.js 20.9 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Production: `npm run build` then `npm start`.

## Routes and flow

- `/`: existing marketing design, calculator, carousels and animated map.
- Login and contact CTAs open a native accessible phone-number dialog.
- `/auth`: standalone phone entry, also used when opening chat without a contact.
- `/chat`: centered conversational interface with suggested prompts, message search and an account menu.
- Previous `/index.html` and `/refinance.html` URLs redirect to `/`.

The phone number is validated and retained in sessionStorage, never placed in the URL. This is a demonstration entry flow, not verified authentication; no OTP is sent. Closing the browser session clears the stored number. Chat is wired to the Groq Chat Completions API and requires a server API key. No live lender offers or backend persistence are connected.

## Structure and design

- `app/`: Next.js routes, layout and styles for login/chat.
- `components/`: React phone form and modal; server-rendered marketing React component.
- `global.css`: existing design tokens and marketing styles.
- `public/`: served assets and preserved marketing interactions.
- Root HTML/JS files are legacy source references; Next.js serves the application.
- `original/`: unchanged source backups.

The marketing markup and DOM interactions are retained as a migration boundary to preserve the existing experience. New application flows use React. Edit `components/marketing-page.jsx` for the active marketing content, `public/landing.js` for calculator/carousel behavior, and `public/hero-map.js` for the map.

New UI shares existing purple, spacing, type and radius tokens. Booking and WhatsApp CTAs enter the same contact-entry flow rather than contacting a service. Existing marketing claims and testimonials were preserved.

## Attachments and dictation

Attachment infrastructure supports any file type (up to five files, 25 MB each); its toolbar entry is currently removed. Images and audio have local previews; files remain in browser memory and appear on the sent message. They are not stored on a server or analysed by the assistant, and refresh clears them.

The microphone uses the browser SpeechRecognition service for live interim text and final text in the composer. Stop dictation, edit and send. Requires a supported browser, microphone permission and typically a network connection. The browser's speech provider may process microphone audio; unsupported browsers show a fallback message.

Audio attachments have an explicit **Transcribe audio** action. Copy `.env.example` to `.env.local` and configure `GROQ_API_KEY` to enable `/api/transcribe`; no client key is used. Only this action sends the selected audio to Groq. The returned transcript goes into the editable composer, never automatically into chat. The endpoint validates type/size, handles timeouts and provider failures. Audio transcription has not been tested with a live audio upload. Add verified authentication and service rate limits before exposing the transcription endpoint publicly.

## Chat component gallery

`/chat/components` contains only the active conversation UI: message bubbles and suggested answers, composer with dictation and waveform, search overlay, captured-profile card, savings card, document-preparation card and pathway card. The old multi-step assessment forms and application tracker have been removed. Attachment selection is not currently reachable from the chat, so its standalone gallery preview has also been removed.

Run `node --test tests/*.test.mjs` for calculator, checklist, provider-pool and endpoint checks.

## Conversational AI

`/chat` now sends conversation history and captured profile data to `/api/chat`. It no longer opens the multi-step form; `/chat/components` is the component review space. Configure `GROQ_API_KEY` in `.env.local`, optionally set `GROQ_CHAT_MODEL`, then restart your development server. No credentials are bundled and there is no scripted success fallback when the model is unavailable.

The Groq API uses a strict structured-output schema for natural replies, profile updates, suggested answers and optional contextual cards. Unknown profile details start as null. The instructions require corrections, avoid repeated questions and prohibit invented offers, approvals or file extraction. Profile-summary, savings, document and pathway cards are rendered inside the relevant response. Financial results come from the deterministic calculator after server validation, rather than model arithmetic. Live Groq tests with fictional borrower details verified multi-field extraction, balance corrections and years-to-months conversion. Mocked API tests verify the request/response contract and failure states. Chat defaults to openai/gpt-oss-120b hosted by Groq; audio uses whisper-large-v3-turbo.

Conversation/profile state stays in browser memory and is sent to Groq on each turn; it is not persisted by this app. Do not collect identity numbers or credentials in this chat. As with transcription, add verified authentication and service rate limits before a public deployment.

`GROQ_API_KEYS` optionally supplies a comma-separated pool of additional server-side keys. Chat requests rotate across the configured keys; a 429 response puts that key on cooldown and tries another available key. Other provider failures are returned rather than silently retried. If all keys are cooling down, the endpoint returns 429 with Retry-After. Pool state is process-local. Keys within one organization still share that organization's limits.

## Voice conversation

When the composer is empty, the waveform button opens a hands-free voice conversation. The separate microphone button still dictates into the draft. Voice mode transcribes one utterance using browser SpeechRecognition, sends it through the same Groq chat flow, reads the response using browser speech synthesis, then resumes listening after playback. Listening is stopped during playback to avoid feeding the assistant's own voice back into recognition. Pause, interrupt and end controls stop the relevant audio activity; closing the panel retains completed text turns in chat. Browser support, microphone permission and available system voices determine availability and audio quality. The gallery provides a local voice preview without calling the AI service.

Controller tests cover turn sequencing, duplicate end events, pause/resume, teardown during pending requests and unsupported/denied microphone states. Real microphone/audio playback still needs manual device verification.
