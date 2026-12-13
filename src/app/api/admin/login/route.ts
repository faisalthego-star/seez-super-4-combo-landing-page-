import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, sessionTtlSeconds, signSession } from "@/lib/admin-auth";

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const password = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;
  if (!password || !sessionSecret || sessionSecret.length < 32) {
    return NextResponse.json(
      { error: "Admin authentication is not configured on the server" },
      { status: 503 },
    );
  }

  let submitted: unknown;
  try {
    submitted = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const candidate = submitted && typeof submitted === "object" &&
    "password" in submitted && typeof submitted.password === "string"
    ? submitted.password
    : "";
  const expectedHash = createHash("sha256").update(password).digest();
  const candidateHash = createHash("sha256").update(candidate).digest();
  if (!timingSafeEqual(expectedHash, candidateHash)) {
    return NextResponse.json({ error: "পাসওয়ার্ড সঠিক নয়" }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_COOKIE, signSession(Math.floor(Date.now() / 1000)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: sessionTtlSeconds(),
  });
  return response;
}
