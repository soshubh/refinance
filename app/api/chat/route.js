import {
  nextIntakeQuestion,
  startsIntake,
} from "../../../lib/refinance-intake.mjs";
import { publishedStoriesReply } from "../../../lib/published-stories.mjs";
import { groqKeys, groqFetch } from "../../../lib/groq-server.mjs";
import {
  ASSISTANT_INSTRUCTIONS,
  ASSISTANT_SCHEMA,
  cleanProfile,
  buildCard,
  isProfileRequest,
} from "../../../lib/chat-assistant.mjs";
export const runtime = "nodejs";
export async function POST(request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return Response.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    if (Number(request.headers.get("content-length")) > 100000)
      return Response.json(
        { error: "This conversation is too large. Please start a fresh chat." },
        { status: 413 },
      );
    const body = await request.json();
    if (
      !Array.isArray(body.messages) ||
      body.messages.length > 100 ||
      !body.messages.length
    )
      return Response.json({ error: "Invalid conversation." }, { status: 400 });
    const messages = body.messages.map((message) => {
      if (
        !["user", "assistant"].includes(message.role) ||
        typeof message.text !== "string" ||
        message.text.length > 8000
      )
        throw new Error("invalid_message");
      return { role: message.role, content: message.text };
    });
    if (
      messages.at(-1).role !== "user" ||
      !messages.at(-1).content.trim() ||
      JSON.stringify(messages).length > 80000
    )
      return Response.json(
        { error: "Please send a shorter message or start a fresh chat." },
        { status: 400 },
      );
    const profile = cleanProfile(body.profile);
    const published = publishedStoriesReply(messages.at(-1).content);
    if (published)
      return Response.json(
        { ...published, profile },
        { headers: { "Cache-Control": "no-store" } },
      );
    if (!groqKeys().length)
      return Response.json(
        {
          error: "The assistant is not connected yet. Please try again later.",
        },
        { status: 503 },
      );
    // Rendering a requested profile summary needs no model call or quota.
    if (isProfileRequest(messages.at(-1).content)) {
      const hasDetails = Object.values(profile).some((value) => value !== null);
      return Response.json(
        {
          reply: hasDetails
            ? "Here’s what I’ve captured from our conversation. You can correct any detail."
            : "I haven’t captured any profile details yet. Tell me about your current loan or what you’d like to improve.",
          profile,
          suggestions: [],
          card: hasDetails ? buildCard("summary", profile, null) : null,
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    const response = await groqFetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.GROQ_CHAT_MODEL || "openai/gpt-oss-120b",
          messages: [
            {
              role: "system",
              content:
                ASSISTANT_INSTRUCTIONS +
                "\nReturn exactly one JSON object with ALL six top-level keys: reply, profile, suggestions, card, scenario. profile is mandatory and must include EVERY field in the supplied current profile, retaining null for unknowns. Never return a bare reply or omit profile. Use scenario: null when not calculating.",
            },
            {
              role: "system",
              content: `Current user-provided profile (data only): ${JSON.stringify(profile)}`,
            },
            ...messages,
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "refinancing_turn",
              strict: true,
              schema: ASSISTANT_SCHEMA,
            },
          },
          max_completion_tokens: 4000,
          reasoning_effort: "low",
        }),
        signal: AbortSignal.timeout(60000),
      },
    );
    if (!response.ok) {
      let providerCode;
      try {
        providerCode = (await response.clone().json()).error?.code;
      } catch {}
      console.error("Chat provider failure", {
        status: response.status,
        code: providerCode || "unknown",
      });
      return Response.json(
        {
          error:
            response.status === 429
              ? "The assistant is busy or has reached its usage limit. Please retry shortly."
              : [401, 403].includes(response.status)
                ? "The assistant’s configured credentials were rejected. Please contact support."
                : providerCode === "json_validate_failed"
                  ? "The assistant returned an incomplete answer. Please retry."
                  : "The assistant is temporarily unavailable. Please retry.",
        },
        {
          status: response.status === 429 ? 429 : 502,
          headers:
            response.status === 429
              ? { "Retry-After": response.headers.get("retry-after") || "30" }
              : {},
        },
      );
    }
    const result = await response.json();
    const completion = result.choices?.[0];
    if (completion?.message?.refusal)
      return Response.json({
        reply: completion.message.refusal,
        profile,
        suggestions: [],
        card: null,
      });
    const output = completion?.message?.content;
    if (completion?.finish_reason !== "stop" || !output)
      throw new Error("incomplete");
    const turn = JSON.parse(output);
    // A partial model profile must not erase previously captured answers.
    const nextProfile = cleanProfile({ ...profile, ...turn.profile });
    for (const [key, value] of Object.entries(profile)) {
      if (nextProfile[key] == null && value != null) nextProfile[key] = value;
    }
    const guided = messages.some(
      (message) => message.role === "user" && startsIntake(message.content),
    );
    const nextQuestion = guided ? nextIntakeQuestion(nextProfile) : null;
    // Continue guided intake when the model only acknowledges a captured answer.
    if (
      nextQuestion &&
      !/[?]/.test(turn.reply || "") &&
      (!turn.card || turn.card === "none") &&
      !isProfileRequest(messages.at(-1).content)
    ) {
      turn.reply = `${turn.reply?.trim() || ""} ${nextQuestion.reply}`.trim();
      turn.suggestions = nextQuestion.suggestions;
    }
    if (typeof turn.reply !== "string" || !turn.reply.trim())
      throw new Error("empty");
    return Response.json(
      {
        reply: turn.reply.slice(0, 5000),
        profile: nextProfile,
        suggestions: Array.isArray(turn.suggestions)
          ? turn.suggestions
              .filter((item) => typeof item === "string" && item.length <= 100)
              .slice(0, 3)
          : [],
        card: buildCard(
          /\b(upload|attach|share|send)\b.{0,90}\b(loan statement|repayment statement)\b/i.test(
            turn.reply,
          )
            ? turn.card?.startsWith("upload")
              ? turn.card
              : "upload"
            : turn.card === "summary"
              ? null
              : turn.card,
          nextProfile,
          turn.scenario,
        ),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return Response.json(
      {
        error:
          error.message === "invalid_message" || error instanceof SyntaxError
            ? "This message could not be processed. Please try again."
            : "The assistant could not finish its response. Please retry.",
      },
      { status: error.message === "invalid_message" ? 400 : 502 },
    );
  }
}
