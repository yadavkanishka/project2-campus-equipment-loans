
"use client";

import { useState } from "react";
import { recordReturn } from "@/app/depot/actions";

interface ReturnButtonProps {
  requestId: number;
}

export default function ReturnButton({
  requestId,
}: ReturnButtonProps) {
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleReturn() {
    setIsSubmitting(true);
    setMessage("");

    try {
      const result = await recordReturn(requestId, notes);
      setMessage(result.message);

      if (result.success) {
        setNotes("");
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mt-6 border-t border-slate-200 pt-5">
      <label
        htmlFor={`return-notes-${requestId}`}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        Return Notes (optional)
      </label>

      <textarea
        id={`return-notes-${requestId}`}
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        rows={2}
        maxLength={500}
        disabled={isSubmitting}
        placeholder="Add notes about the returned equipment..."
        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
      />

      <button
        type="button"
        onClick={handleReturn}
        disabled={isSubmitting}
        className="mt-4 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-50"
      >
        {isSubmitting ? "Recording..." : "Record Return"}
      </button>

      {message && (
        <p
          role="status"
          className="mt-3 text-sm font-medium text-slate-700"
        >
          {message}
        </p>
      )}
    </div>
  );
}
