
import { redirect } from "next/navigation";
import db from "./db";
import { getSession, type StaffRole } from "./session";

// Confirm that the logged-in staff member has the required role.
export async function requireRole(requiredRole: StaffRole) {
  const session = await getSession();

  // Redirect users who are not logged in.
  if (!session) {
    redirect("/login");
  }

  // Check that the account still exists and is active.
  const account = db
    .prepare(
      `SELECT id, role, is_active
       FROM users
       WHERE id = ?`
    )
    .get(session.userId) as
    | { id: number; role: StaffRole; is_active: number }
    | undefined;

  // Reject deleted, disabled, or changed accounts.
  if (
    !account ||
    account.is_active !== 1 ||
    account.role !== session.role
  ) {
    redirect("/login");
  }

  // Send staff to their own dashboard if they open the wrong one.
  if (session.role !== requiredRole) {
    redirect(
      session.role === "Coordinator"
        ? "/coordinator"
        : "/depot"
    );
  }

  return session;
}
