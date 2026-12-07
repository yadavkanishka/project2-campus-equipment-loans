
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

// Mark a picked-up loan request as overdue.
export async function markLoanOverdue(requestId: number) {
  // Only Coordinators can mark loans as overdue.
  const session = await requireRole("Coordinator");

  // Validate the request ID.
  if (!Number.isInteger(requestId) || requestId < 1) {
    return {
      success: false,
      message: "Invalid loan request.",
    };
  }

  // Get today's date using the campus timezone.
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Toronto",
  });

  try {
    // Update the request and record its history together.
    const updateRequest = db.transaction(() => {
      const request = db
        .prepare(
          `SELECT id, tracking_code, status, needed_until
           FROM loan_requests
           WHERE id = ?`
        )
        .get(requestId) as
        | {
            id: number;
            tracking_code: string;
            status: string;
            needed_until: string;
          }
        | undefined;

      // Only picked-up requests can become overdue.
      if (!request || request.status !== "Picked Up") {
        return {
          success: false,
          message: "Only picked-up requests can be marked overdue.",
        };
      }

      // The expected return date must have passed.
      if (request.needed_until >= today) {
        return {
          success: false,
          message: "This loan is not overdue yet.",
        };
      }

      const result = db
        .prepare(
          `UPDATE loan_requests
           SET status = 'Overdue'
           WHERE id = ? AND status = 'Picked Up'`
        )
        .run(requestId);

      if (result.changes !== 1) {
        throw new Error("The request status changed unexpectedly.");
      }

      // Record the status change for the audit history.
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
        "Picked Up",
        "Overdue",
        session.userId,
        "Marked overdue by Coordinator after the expected return date."
      );

      return {
        success: true,
        trackingCode: request.tracking_code,
        message: "Loan successfully marked as overdue.",
      };
    });

    const result = updateRequest();

    if (!result.success) {
      return result;
    }

    revalidatePath("/coordinator");
    revalidatePath(`/status/${result.trackingCode}`);
    revalidatePath("/depot");

    return {
      success: true,
      message: result.message,
    };
  } catch {
    return {
      success: false,
      message: "Unable to update this loan. Please try again.",
    };
  }
}
