import crypto from "crypto";
import { cookies } from "next/headers";

export const COOKIE_NAME = "ssl_admin_session";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@suryasangam.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "prayagraj@12345";
const SESSION_SECRET =
  process.env.SESSION_SECRET || "suryasangam-solar-light-secret-2026";

export function verifyCredentials(email, password) {
  return (
    String(email || "").trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
    String(password || "") === ADMIN_PASSWORD
  );
}

export function createSessionToken(email) {
  const payload = JSON.stringify({
    email,
    role: "admin",
    iat: Date.now(),
  });
  const encoded = Buffer.from(payload).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  if (sig !== expectedSig) return null;
  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

export function isAdminAuthenticated() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const session = verifySessionToken(token);
    return Boolean(session && session.role === "admin");
  } catch {
    return false;
  }
}
