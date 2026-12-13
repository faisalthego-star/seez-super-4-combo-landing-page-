import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "seez_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12;

function sessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters");
  }
  return secret;
}

export function signSession(issuedAt: number) {
  const payload = String(issuedAt);
  const signature = createHmac("sha256", sessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function isValidSession(value: string | undefined) {
  if (!value) return false;
  const [issuedAtText, signature] = value.split(".");
  const issuedAt = Number(issuedAtText);
  if (!Number.isSafeInteger(issuedAt) || !signature) return false;
  const age = Math.floor(Date.now() / 1000) - issuedAt;
  if (age < 0 || age > SESSION_TTL_SECONDS) return false;

  const expected = signSession(issuedAt).split(".")[1];
  const actualBytes = Buffer.from(signature);
  const expectedBytes = Buffer.from(expected);
  return actualBytes.length === expectedBytes.length &&
    timingSafeEqual(actualBytes, expectedBytes);
}

export async function isAdminRequest() {
  if (!process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET.length < 32) {
    return false;
  }
  const session = (await cookies()).get(ADMIN_COOKIE)?.value;
  return isValidSession(session);
}

export function sessionTtlSeconds() {
  return SESSION_TTL_SECONDS;
}
