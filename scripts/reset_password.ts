import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";
import db from "../lib/db";

// Create a secure password hash.
function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");

  return `scrypt:${salt}:${hash}`;
}

async function main() {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const accounts = [
      { username: "coordinator", role: "Coordinator" },
      { username: "depotstaff", role: "Depot Staff" },
    ];

    for (const account of accounts) {
      const password = await rl.question(
        `Enter a new password for ${account.role}: `
      );

      if (password.length < 12) {
        throw new Error("Password must contain at least 12 characters.");
      }

      const result = db
        .prepare(
          `UPDATE users
           SET password_hash = ?
           WHERE username = ? AND is_active = 1`
        )
        .run(hashPassword(password), account.username);

      if (result.changes !== 1) {
        throw new Error(
          `Could not update the ${account.role} account.`
        );
      }

      console.log(`${account.role} password updated successfully.`);
    }

    console.log("Both test passwords have been reset.");
  } finally {
    rl.close();
    db.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
