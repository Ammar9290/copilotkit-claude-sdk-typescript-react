/**
 * Harness glue for /auth. The doc calls `verifyJwt(token) // your validation`
 * (and `verifyRequest`, `userOwnsThread`) without defining them. This is a
 * minimal HS256 JWT — real signature check, no library — so the demo can mint
 * tokens for two users and the runtime can genuinely reject a bad one.
 * Server-only (node:crypto).
 */
import { createHmac, timingSafeEqual } from "node:crypto";

const SECRET = process.env.AUTH_DEMO_JWT_SECRET ?? "harness-demo-secret-not-for-production";

export type User = { sub: string; name: string; role: "admin" | "viewer" };

export const DEMO_USERS: Record<string, User> = {
  alice: { sub: "u-alice", name: "Alice", role: "admin" },
  bob: { sub: "u-bob", name: "Bob", role: "viewer" },
};

const b64 = (s: string | Buffer) => Buffer.from(s).toString("base64url");
const sign = (data: string) => createHmac("sha256", SECRET).update(data).digest("base64url");

export function mintJwt(user: User): string {
  const head = b64(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64(JSON.stringify({ ...user, iat: Math.floor(Date.now() / 1000) }));
  return `${head}.${body}.${sign(`${head}.${body}`)}`;
}

/** Returns the user, or null when the signature or shape is wrong. */
export function verifyJwt(token: string): User | null {
  const [head, body, sig] = token.split(".");
  if (!head || !body || !sig) return null;
  const want = Buffer.from(sign(`${head}.${body}`));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as User;
  } catch {
    return null;
  }
}

export async function verifyRequest(request: Request): Promise<User | null> {
  const authHeader = request.headers.get("authorization");
  return authHeader?.startsWith("Bearer ") ? verifyJwt(authHeader.slice(7)) : null;
}

/** The doc's `thread_owners` table, in memory. A thread nobody owns yet is
 * claimed by the first caller (the doc: "Write a row when a conversation is
 * first created"). */
const threadOwners = new Map<string, string>();
export async function userOwnsThread(userId: string, threadId: string): Promise<boolean> {
  const owner = threadOwners.get(threadId);
  if (!owner) {
    threadOwners.set(threadId, userId);
    return true;
  }
  return owner === userId;
}
