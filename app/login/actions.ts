
"use server";

import { redirect } from "next/navigation";
import { authenticateStaff } from "@/lib/auth";
import { createSession } from "@/lib/session";
import { deleteSession } from "@/lib/session";

// Authenticate staff and create their login session.
export async function login(formData: FormData) {
  const username = formData.get("username");
  const password = formData.get("password");

  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username.trim() ||
    !password
  ) {
    redirect("/login?error=1");
  }

  const account = await authenticateStaff(username, password);

  if (!account) {
    redirect("/login?error=1");
  }

  await createSession({
    userId: account.id,
    username: account.username,
    role: account.role,
  });

  redirect(
    account.role === "Coordinator"
      ? "/coordinator"
      : "/depot"
  );
}
// Log out the current staff member.
export async function logout() {
    await deleteSession();
    redirect("/login");
}
