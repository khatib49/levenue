import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { AppError } from "./errors";

/**
 * The team signs in at /admin with ADMIN_PASSWORD. The session is an HttpOnly cookie holding an expiry time signed
 * with SESSION_SECRET (HMAC-SHA256). Without ADMIN_PASSWORD a random one is printed in the server log at start.
 */
export const SESSION_COOKIE = "lv_admin";
const SESSION_HOURS = 24 * 7;
const MAX_ATTEMPTS = 8;

const globalAuth = globalThis as unknown as {
  __levenueAuth?: { secret: string; password: string; attempts: Map<string, { count: number; until: number }> };
};

function authState() {
  if (!globalAuth.__levenueAuth) {
    const password = process.env.ADMIN_PASSWORD || randomBytes(9).toString("base64url");
    if (!process.env.ADMIN_PASSWORD) {
      console.log(`[levenue] Admin password for this run: ${password} (set ADMIN_PASSWORD to choose one)`);
    }
    globalAuth.__levenueAuth = {
      secret: process.env.SESSION_SECRET || randomBytes(32).toString("hex"),
      password,
      attempts: new Map(),
    };
  }
  return globalAuth.__levenueAuth;
}

function sameText(first: string, second: string): boolean {
  const a = createHmac("sha256", "compare").update(first).digest();
  const b = createHmac("sha256", "compare").update(second).digest();
  return timingSafeEqual(a, b);
}

function sign(value: string): string {
  return createHmac("sha256", authState().secret).update(value).digest("base64url");
}

function isValidToken(token: string | undefined): boolean {
  const [expires, signature] = token?.split(".") ?? [];
  if (!expires || !signature) {
    return false;
  }
  return sameText(signature, sign(`admin.${expires}`)) && Number(expires) > Date.now();
}

/** Checks the password and returns the cookie value, or throws after too many wrong tries. */
export function signIn(password: string, clientKey: string): { token: string; maxAge: number } {
  const state = authState();
  const attempt = state.attempts.get(clientKey);
  if (attempt && attempt.count >= MAX_ATTEMPTS && attempt.until > Date.now()) {
    throw new AppError("Too many attempts. Try again in 15 minutes.", 429);
  }
  if (!sameText(password, state.password)) {
    const count = attempt && attempt.until > Date.now() ? attempt.count + 1 : 1;
    state.attempts.set(clientKey, { count, until: Date.now() + 15 * 60_000 });
    throw new AppError("Wrong password", 401);
  }
  state.attempts.delete(clientKey);
  const expires = String(Date.now() + SESSION_HOURS * 3_600_000);
  return { token: `${expires}.${sign(`admin.${expires}`)}`, maxAge: SESSION_HOURS * 3600 };
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return isValidToken(store.get(SESSION_COOKIE)?.value);
}

/** Throws 401 unless the request comes from a signed-in team member. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) {
    throw new AppError("Please sign in", 401);
  }
}
