
"use client";

import { useState } from "react";
import { recordPickup } from "@/app/depot/actions";

interface PickupButtonProps {
  requestId: number;
}

export default function PickupButton({
  requestId,
}: PickupButtonProps) {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handlePickup() {
    setIsSubmitting(true);
    setMessage("");

    try {
      const result = await recordPickup(requestId);
      setMessage(result.message);
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mt-6 border-t border-slate-200 pt-5">
      <button
        type="button"
        onClick={handlePickup}
        disabled={isSubmitting}
        className="rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:opacity-50"
      >
        {isSubmitting ? "Recording..." : "Record Pickup"}
      </button>

      {message && (
        <p role="status" className="mt-3 text-sm font-medium text-slate-700">
          {message}
        </p>
      )}
    </div>
  );
}
