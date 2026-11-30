
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

// Define the two staff roles.
export type StaffRole = "Coordinator" | "Depot Staff";

// Information stored in a staff session.
export interface SessionPayload {
  userId: number;
  username: string;
  role: StaffRole;
  expiresAt: number;
}

// Session cookie settings.
const COOKIE_NAME = "campus_session";
const SESSION_DURATION = 60 * 60 * 8; // 8 hours

// Retrieve the secret used to sign sessions.
function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET is missing or invalid.");
  }

  return secret;
}

// Create a signature for the session data.
function signSession(payload: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
}

// Create and save a staff session.
export async function createSession(
  user: Omit<SessionPayload, "expiresAt">
) {
  const expiresAt = Date.now() + SESSION_DURATION * 1000;

  const session: SessionPayload = {
    ...user,
    expiresAt,
  };

  const payload = Buffer.from(JSON.stringify(session))
    .toString("base64url");

  const signature = signSession(payload);
  const token = `${payload}.${signature}`;

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION,
  });
}

// Read and verify the current staff session.
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  try {
    const [payload, signature] = token.split(".");

    if (!payload || !signature) {
      return null;
    }

    const expectedSignature = signSession(payload);

    const signatureBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(signatureBuffer, expectedBuffer)
    ) {
      return null;
    }

    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as SessionPayload;

    if (
      !Number.isInteger(session.userId) ||
      typeof session.username !== "string" ||
      !["Coordinator", "Depot Staff"].includes(session.role) ||
      typeof session.expiresAt !== "number" ||
      session.expiresAt <= Date.now()
    ) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

// Delete the staff session.
export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
