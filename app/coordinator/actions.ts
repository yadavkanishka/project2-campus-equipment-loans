
"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import { requireRole } from "@/lib/permissions";
import { setApiEnabled } from "@/lib/settings";

// Approve or deny a pending equipment loan request.
export async function decideLoanRequest(
  requestId: number,
  decision: "Approved" | "Denied",
  reason: string
) {
  // Only Coordinators can make decisions.
  const session = await requireRole("Coordinator");

  // Validate the submitted information.
  if (
    !Number.isInteger(requestId) ||
    requestId < 1 ||
    !["Approved", "Denied"].includes(decision) ||
    (decision === "Denied" && !reason.trim())
  ) {
    return {
      success: false,
      message: "Invalid decision or missing denial reason.",
    };
  }

  // Find the request and confirm it is still pending.
  const request = db
    .prepare(
      `SELECT id, tracking_code, status
       FROM loan_requests
       WHERE id = ?`
    )
    .get(requestId) as
    | { id: number; tracking_code: string; status: string }
    | undefined;

  if (!request || request.status !== "Pending") {
    return {
      success: false,
      message: "This request does not exist or has already been processed.",
    };
  }

  const cleanReason = reason.trim();

  // Update the request and record its status history together.
  const updateRequest = db.transaction(() => {
    db.prepare(
      `UPDATE loan_requests
       SET status = ?, decision_reason = ?
       WHERE id = ? AND status = 'Pending'`
    ).run(decision, cleanReason || null, requestId);

    db.prepare(
      `INSERT INTO request_status_history (
        loan_request_id,
        previous_status,
        new_status,
        changed_by,
        reason
      ) VALUES (?, ?, ?, ?, ?)`
    ).run(
      requestId,
      "Pending",
      decision,
      session.userId,
      cleanReason || null
    );
  });

  try {
    updateRequest();

    revalidatePath("/coordinator");
    revalidatePath(`/status/${request.tracking_code}`);

    return {
      success: true,
      message: `Request ${decision.toLowerCase()} successfully.`,
    };
  } catch {
    return {
      success: false,
      message: "Unable to process this request. Please try again.",
    };
  }
}

// Enable or disable the public equipment API.
export async function updateApiSetting(enabled: boolean) {
  // Only Coordinators can change this setting.
  await requireRole("Coordinator");

  // Validate the submitted value.
  if (typeof enabled !== "boolean") {
    return {
      success: false,
      message: "Invalid API setting.",
    };
  }

  try {
    setApiEnabled(enabled);

    revalidatePath("/coordinator");

    return {
      success: true,
      message: enabled
        ? "Equipment API enabled successfully."
        : "Equipment API disabled successfully.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to update the API setting. Please try again.",
    };
  }
}
