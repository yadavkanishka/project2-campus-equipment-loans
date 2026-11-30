
"use client";

import { useState } from "react";
import { decideLoanRequest } from "@/app/coordinator/actions";

interface RequestDecisionProps {
  requestId: number;
  status: string;
}

export default function RequestDecision({
  requestId,
  status,
}: RequestDecisionProps) {
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleDecision(
    decision: "Approved" | "Denied"
  ) {
    if (decision === "Denied" && !reason.trim()) {
      setMessage("Please enter a reason for denying this request.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      const result = await decideLoanRequest(
        requestId,
        decision,
        reason
      );

      setMessage(result.message);
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (status !== "Pending") {
    return null;
  }

  return (
    <div className="mt-6 border-t border-slate-200 pt-5">
      <label
        htmlFor={`reason-${requestId}`}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        Decision reason (required for denial)
      </label>

      <textarea
        id={`reason-${requestId}`}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        rows={2}
        maxLength={500}
        disabled={isSubmitting}
        placeholder="Enter a reason if you need to deny this request..."
        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
      />

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => handleDecision("Approved")}
          disabled={isSubmitting}
          className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
        >
          {isSubmitting ? "Processing..." : "Approve"}
        </button>

        <button
          type="button"
          onClick={() => handleDecision("Denied")}
          disabled={isSubmitting}
          className="rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
        >
          {isSubmitting ? "Processing..." : "Deny"}
        </button>
      </div>

      {message && (
        <p
          role="status"
          className="mt-4 text-sm font-medium text-slate-700"
        >
          {message}
        </p>
      )}
    </div>
  );
}
