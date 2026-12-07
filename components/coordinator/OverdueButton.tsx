
"use client";

import { useState } from "react";
import { markLoanOverdue } from "@/app/coordinator/actions";

interface OverdueButtonProps {
  requestId: number;
  neededUntil: string;
}

export default function OverdueButton({
  requestId,
  neededUntil,
}: OverdueButtonProps) {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Show the button only after the expected return date has passed.
  const isPastDue =
    neededUntil < new Date().toLocaleDateString("en-CA");

  if (!isPastDue) {
    return null;
  }

  async function handleMarkOverdue() {
    setIsSubmitting(true);
    setMessage("");

    try {
      const result = await markLoanOverdue(requestId);
      setMessage(result.message);
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mt-5 border-t border-slate-200 pt-5">
      <button
        type="button"
        onClick={handleMarkOverdue}
        disabled={isSubmitting}
        className="rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-50"
      >
        {isSubmitting ? "Updating..." : "Mark as Overdue"}
      </button>

      {message && (
        <p role="status" className="mt-3 text-sm font-medium text-slate-700">
          {message}
        </p>
      )}
    </div>
  );
}
