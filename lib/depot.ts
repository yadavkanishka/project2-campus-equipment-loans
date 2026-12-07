
import db from "./db";

// Define the information needed by the Depot Staff dashboard.
export interface DepotLoanRequest {
  id: number;
  tracking_code: string;
  requester_name: string;
  department: string;
  equipment_name: string;
  quantity: number;
  needed_from: string;
  needed_until: string;
  status: string;
}

// Retrieve requests that are approved or awaiting return.
export async function getDepotLoanRequests(): Promise<DepotLoanRequest[]> {
  const requests = db
    .prepare(
      `SELECT
        lr.id,
        lr.tracking_code,
        lr.requester_name,
        lr.department,
        e.name AS equipment_name,
        lr.quantity,
        lr.needed_from,
        lr.needed_until,
        lr.status
      FROM loan_requests lr
      JOIN equipment e ON lr.equipment_id = e.id
      WHERE lr.status IN ('Approved', 'Picked Up', 'Overdue')
      ORDER BY lr.needed_from ASC`
    )
    .all() as DepotLoanRequest[];

  return requests;
}
