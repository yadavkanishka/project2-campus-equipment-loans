
import { scryptSync, timingSafeEqual } from "node:crypto";
import db from "./db";
import type { StaffRole } from "./session";

// Define the staff account information retrieved from SQLite.
interface StaffAccount {
  id: number;
  username: string;
  password_hash: string;
  role: StaffRole;
  is_active: number;
}

// Verify a password against its stored scrypt hash.
function verifyPassword(
  password: string,
  storedHash: string
): boolean {
  try {
    const [algorithm, salt, originalHash] = storedHash.split(":");

    if (
      algorithm !== "scrypt" ||
      !salt ||
      !originalHash ||
      !/^[a-f0-9]{32}$/i.test(salt) ||
      !/^[a-f0-9]{128}$/i.test(originalHash)
    ) {
      return false;
    }

    const suppliedHash = scryptSync(password, salt, 64);
    const originalBuffer = Buffer.from(originalHash, "hex");

    return timingSafeEqual(suppliedHash, originalBuffer);
  } catch {
    return false;
  }
}

// Authenticate a staff member using their username and password.
export async function authenticateStaff(
  username: string,
  password: string
): Promise<StaffAccount | null> {
  const account = db
    .prepare(
      `SELECT id, username, password_hash, role, is_active
       FROM users
       WHERE username = ?`
    )
    .get(username.trim()) as StaffAccount | undefined;

  if (!account || account.is_active !== 1) {
    return null;
  }

  if (!verifyPassword(password, account.password_hash)) {
    return null;
  }

  return account;
}
