import db from "./db";

// Define the structure of a loan request.
export interface LoanRequestRecord {
  id: number;
  tracking_code: string;
  requester_name: string;
  department: string;
  equipment_name: string;
  quantity: number;
  purpose: string;
  needed_from: string;
  needed_until: string;
  status: string;
  decision_reason: string | null;
  created_at: string;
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
        lr.created_at
      FROM loan_requests lr
      JOIN equipment e ON lr.equipment_id = e.id
      ORDER BY
        CASE WHEN lr.status = 'Pending' THEN 0 ELSE 1 END,
        lr.created_at DESC`
    )
    .all() as LoanRequestRecord[];

  return requests;
}