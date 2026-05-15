import { encode } from "next-auth/jwt";

// AUTH_SECRET is loaded into process.env by playwright.config.ts (from .env.local
// in local dev, or from CI environment). Both the test runner and the webServer
// process use the same value so that the fixture's encoded cookie can be decrypted
// by the running Next.js server.
const SECRET = process.env.AUTH_SECRET ?? "test-secret-for-e2e-only";

// Auth.js v5 (beta.25) uses "authjs.session-token" for non-secure (localhost)
// and "__Secure-authjs.session-token" for HTTPS. getToken() defaults salt to
// the cookie name, so encode() must use the same salt.
const AUTH_URL = process.env.AUTH_URL ?? "http://localhost:3000";
const COOKIE_NAME = AUTH_URL.startsWith("https://")
  ? "__Secure-authjs.session-token"
  : "authjs.session-token";

export async function adminSessionCookie(email: string) {
  const token = { email, role: "OWNER", name: "Test Admin", sub: email };
  const encoded = await encode({
    token,
    secret: SECRET,
    salt: COOKIE_NAME,
    maxAge: 60 * 60 * 24 * 30, // 30 days — matches auth config
  });
  return {
    name: COOKIE_NAME,
    value: encoded,
    domain: "localhost",
    path: "/",
  };
}
