
// Shared fields used by the Coordinator, Depot Staff, and status page.
export interface LoanRequestBase {
  tracking_code: string;
  requester_name: string;
  equipment_name: string;
  quantity: number;
  needed_from: string;
  needed_until: string;
  status: string;
}

// Information submitted by someone requesting equipment.
export interface LoanRequestInput {
  requesterName: string;
  department: string;
  equipmentId: number;
  quantity: number;
  purpose: string;
  neededFrom: string;
  neededUntil: string;
}

// Request information displayed on the public tracking page.
export type TrackingLoanRequest = Pick<
  LoanRequestBase,
  | "tracking_code"
  | "requester_name"
  | "equipment_name"
  | "quantity"
  | "needed_from"
  | "needed_until"
  | "status"
> & {
  decision_reason: string | null;
};