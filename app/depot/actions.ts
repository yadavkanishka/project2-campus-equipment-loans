
"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import { requireRole } from "@/lib/permissions";

// Record equipment pickup by Depot Staff.
export async function recordPickup(requestId: number) {
  const session = await requireRole("Depot Staff");

  if (!Number.isInteger(requestId) || requestId < 1) {
    return {
      success: false,
      message: "Invalid loan request.",
    };
  }

  const request = db
    .prepare(
      `SELECT id, tracking_code, status
       FROM loan_requests
       WHERE id = ?`
    )
    .get(requestId) as
    | {
        id: number;
        tracking_code: string;
        status: string;
      }
    | undefined;

  if (!request || request.status !== "Approved") {
    return {
      success: false,
      message: "Only approved requests can be picked up.",
    };
  }

  try {
    const pickupTransaction = db.transaction(() => {
      const update = db
        .prepare(
          `UPDATE loan_requests
           SET status = 'Picked Up'
           WHERE id = ? AND status = 'Approved'`
        )
        .run(requestId);

      if (update.changes !== 1) {
        throw new Error("Request status has changed.");
      }

      db.prepare(
        `INSERT INTO loan_events (
          loan_request_id,
          staff_user_id,
          event_type,
          event_time,
          notes
        ) VALUES (?, ?, ?, ?, ?)`
      ).run(
        requestId,
        session.userId,
        "Pickup",
        new Date().toISOString(),
        "Equipment pickup recorded by Depot Staff."
      );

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
        "Approved",
        "Picked Up",
        session.userId,
        "Equipment pickup recorded."
      );
    });

    pickupTransaction();

    revalidatePath("/depot");
    revalidatePath("/coordinator");
    revalidatePath(`/status/${request.tracking_code}`);

    return {
      success: true,
      message: "Equipment pickup recorded successfully.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to record pickup. Please try again.",
    };
  }
}

// Record equipment return by Depot Staff.
export async function recordReturn(
    requestId: number,
    notes: string
  ) {
    const session = await requireRole("Depot Staff");
  
    if (
      !Number.isInteger(requestId) ||
      requestId < 1 ||
      typeof notes !== "string" ||
      notes.trim().length > 500
    ) {
      return {
        success: false,
        message: "Invalid return information.",
      };
    }
  
    const request = db
      .prepare(
        `SELECT id, tracking_code, status
         FROM loan_requests
         WHERE id = ?`
      )
      .get(requestId) as
      | {
          id: number;
          tracking_code: string;
          status: string;
        }
      | undefined;
  
    if (!request || request.status !== "Picked Up") {
      return {
        success: false,
        message: "Only picked-up equipment can be returned.",
      };
    }
  
    const cleanNotes = notes.trim();
    const returnReason =
      cleanNotes || "Equipment return recorded by Depot Staff.";
  
    try {
      const returnTransaction = db.transaction(() => {
        const update = db
          .prepare(
            `UPDATE loan_requests
             SET status = 'Returned'
             WHERE id = ? AND status = 'Picked Up'`
          )
          .run(requestId);
  
        if (update.changes !== 1) {
          throw new Error("Request status has changed.");
        }
  
        db.prepare(
          `INSERT INTO loan_events (
            loan_request_id,
            staff_user_id,
            event_type,
            event_time,
            notes
          ) VALUES (?, ?, ?, ?, ?)`
        ).run(
          requestId,
          session.userId,
          "Return",
          new Date().toISOString(),
          returnReason
        );
  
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
          "Returned",
          session.userId,
          returnReason
        );
      });
  
      returnTransaction();
  
      revalidatePath("/depot");
      revalidatePath("/coordinator");
      revalidatePath(`/status/${request.tracking_code}`);
  
      return {
        success: true,
        message: "Equipment return recorded successfully.",
      };
    } catch {
      return {
        success: false,
        message: "Unable to record the return. Please try again.",
      };
    }
  }
  