import db from "./db";
import type { LoanRequestBase } from "./types";

// Define the structure of a loan request.
// Coordinator request information, including conflict detection.
export interface LoanRequestRecord extends LoanRequestBase {
  id: number;
  department: string;
  purpose: string;
  decision_reason: string | null;
  created_at: string;
  has_potential_conflict: boolean;
  conflict_tracking_code: string | null;
  conflict_requester_name: string | null;
  conflict_needed_from: string | null;
  conflict_needed_until: string | null;
}

// Retrieve all loan requests for the Coordinator.
export async function getAllLoanRequests(): Promise<LoanRequestRecord[]> {
  const requests = db
    .prepare(
      `SELECT
        lr.id,
        lr.tracking_code,
        lr.requester_name,
        lr.department,
        e.name AS equipment_name,
        lr.quantity,
        lr.purpose,
        lr.needed_from,
        lr.needed_until,
        lr.status,
        lr.decision_reason,
        lr.created_at,

        CASE
          WHEN lr.status IN ('Pending', 'Approved', 'Picked Up', 'Overdue')
            AND conflict_lr.id IS NOT NULL
          THEN 1
          ELSE 0
        END AS has_potential_conflict,

        conflict_lr.tracking_code AS conflict_tracking_code,
        conflict_lr.requester_name AS conflict_requester_name,
        conflict_lr.needed_from AS conflict_needed_from,
        conflict_lr.needed_until AS conflict_needed_until

      FROM loan_requests lr
      JOIN equipment e ON lr.equipment_id = e.id

      LEFT JOIN loan_requests conflict_lr
        ON conflict_lr.id = (
          SELECT other.id
          FROM loan_requests other
          WHERE lr.status IN ('Pending', 'Approved', 'Picked Up', 'Overdue')
            AND other.equipment_id = lr.equipment_id
            AND other.id != lr.id
            AND other.status IN ('Pending', 'Approved', 'Picked Up', 'Overdue')
            AND other.needed_from <= lr.needed_until
            AND other.needed_until >= lr.needed_from
          ORDER BY other.needed_from ASC, other.created_at DESC
          LIMIT 1
        )

      ORDER BY
        CASE WHEN lr.status = 'Pending' THEN 0 ELSE 1 END,
        lr.created_at DESC`
    )
    .all() as LoanRequestRecord[];

  return requests;
}
