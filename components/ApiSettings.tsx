
"use client";

import { useState } from "react";
import { updateApiSetting } from "@/app/coordinator/actions";

interface ApiSettingsProps {
  initialEnabled: boolean;
}

export default function ApiSettings({
  initialEnabled,
}: ApiSettingsProps) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleToggle() {
    setIsSaving(true);
    setMessage("");

    const newValue = !enabled;

    try {
      const result = await updateApiSetting(newValue);

      if (result.success) {
        setEnabled(newValue);
      }

      setMessage(result.message);
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Public Equipment API
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Control whether external applications can access the equipment API.
          </p>

          <p className="mt-3 text-sm font-medium">
            Current status:{" "}
            <span
              className={
                enabled ? "text-green-700" : "text-red-700"
              }
            >
              {enabled ? "Enabled" : "Disabled"}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggle}
          disabled={isSaving}
          className={`rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
            enabled
              ? "bg-red-600 hover:bg-red-700"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {isSaving
            ? "Updating..."
            : enabled
              ? "Disable API"
              : "Enable API"}
        </button>
      </div>

      {message && (
        <p
          className="mt-4 text-sm text-slate-700"
          role="status"
        >
          {message}
        </p>
      )}
    </section>
  );
}
