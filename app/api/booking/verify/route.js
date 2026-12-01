import { createHmac, timingSafeEqual } from "node:crypto";
export const runtime = "nodejs";
const sends = new Map();
function signature(payload) {
  return createHmac("sha256", process.env.AUTH_SESSION_SECRET)
    .update(payload)
    .digest("base64url");
}
function cookie(name, data, age) {
  const payload = Buffer.from(JSON.stringify(data)).toString("base64url");
  return `${name}=${payload}.${signature(payload)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
}
function challenge(request) {
  try {
    const raw = request.headers
      .get("cookie")
      ?.split(";")
      .map((x) => x.trim())
      .find((x) => x.startsWith("booking_challenge="))
      ?.slice(18);
    const [payload, signed] = raw.split(".");
    const expected = signature(payload);
    if (
      signed.length !== expected.length ||
      !timingSafeEqual(Buffer.from(signed), Buffer.from(expected))
    )
      return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return data.expires > Date.now() ? data : null;
  } catch {
    return null;
  }
}
export async function POST(request) {
  if (
    request.headers.get("origin") &&
    request.headers.get("origin") !== new URL(request.url).origin
  )
    return Response.json({ error: "Invalid request origin." }, { status: 403 });
  if (Number(request.headers.get("content-length")) > 2048)
    return Response.json({ error: "Invalid request." }, { status: 413 });
  const {
    TWILIO_ACCOUNT_SID: account,
    TWILIO_AUTH_TOKEN: token,
    TWILIO_VERIFY_SERVICE_SID: service,
    AUTH_SESSION_SECRET: secret,
  } = process.env;
  if (!account || !token || !service || !secret || secret.length < 32)
    return Response.json(
      {
        error:
          "Phone verification is temporarily unavailable. Please try again later.",
      },
      { status: 503 },
    );
  try {
    const body = await request.json();
    const checking = body.action === "verify";
    if (!checking && body.action !== "send")
      return Response.json({ error: "Invalid request." }, { status: 400 });
    const saved = checking ? challenge(request) : null;
    const phone = checking ? saved?.phone : body.phone;
    if (!phone || !/^\+[1-9]\d{7,14}$/.test(phone))
      return Response.json(
        {
          error: "Enter a phone number with its country code, for example +91.",
        },
        { status: 400 },
      );
    if (checking && !/^\d{4,10}$/.test(body.code || ""))
      return Response.json(
        { error: "Enter the OTP you received." },
        { status: 400 },
      );
    if (!checking) {
      if ((sends.get(phone) || 0) > Date.now())
        return Response.json(
          { error: "Please wait a minute before requesting another OTP." },
          { status: 429 },
        );
      for (const [key, expires] of sends)
        if (expires < Date.now()) sends.delete(key);
      sends.set(phone, Date.now() + 60000);
    }
    const params = new URLSearchParams(
      checking ? { To: phone, Code: body.code } : { To: phone, Channel: "sms" },
    );
    const response = await fetch(
      `https://verify.twilio.com/v2/Services/${encodeURIComponent(service)}/${checking ? "VerificationCheck" : "Verifications"}`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${account}:${token}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params,
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok)
      return Response.json(
        {
          error: checking
            ? "That OTP is invalid or expired. Try again or type resend OTP."
            : "We couldn’t send an OTP. Check your number and try again.",
        },
        { status: response.status === 429 ? 429 : 400 },
      );
    const result = await response.json();
    if (checking && result.status !== "approved")
      return Response.json(
        { error: "That OTP isn’t correct. Please try again." },
        { status: 400 },
      );
    if (!checking && result.status !== "pending")
      return Response.json(
        { error: "We couldn’t start phone verification. Please try again." },
        { status: 502 },
      );
    const headers = new Headers({ "Cache-Control": "no-store" });
    headers.append(
      "Set-Cookie",
      checking
        ? cookie(
            "booking_session",
            { phone, verified: true, expires: Date.now() + 3600000 },
            3600,
          )
        : cookie(
            "booking_challenge",
            { phone, expires: Date.now() + 600000 },
            600,
          ),
    );
    if (checking)
      headers.append(
        "Set-Cookie",
        "booking_challenge=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0",
      );
    return Response.json({ verified: checking }, { headers });
  } catch {
    return Response.json(
      { error: "Phone verification couldn’t finish. Please try again." },
      { status: 502 },
    );
  }
}
