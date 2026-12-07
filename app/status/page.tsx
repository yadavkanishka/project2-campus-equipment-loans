
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function StatusLookupPage() {
  const [trackingCode, setTrackingCode] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const code = trackingCode.trim();

    if (!code) {
      setError("Please enter your tracking code.");
      return;
    }

    router.push(`/status/${encodeURIComponent(code)}`);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-3xl">
          🔎
        </div>

        <h1 className="text-2xl font-bold text-slate-950">
          Track Your Request
        </h1>

        <p className="mt-3 leading-7 text-slate-600">
          Enter the tracking code you received after submitting your
          equipment loan request to check its current status.
        </p>

        <form onSubmit={handleSubmit} className="mt-8">
          <label
            htmlFor="trackingCode"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Tracking Code
          </label>

          <input
            id="trackingCode"
            type="text"
            value={trackingCode}
            onChange={(event) => {
              setTrackingCode(event.target.value);
              setError("");
            }}
            placeholder="Example: LOAN-D51D321F"
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
          />

          {error && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}

          <button
            type="submit"
            className="mt-5 w-full rounded-lg bg-blue-900 px-5 py-3 font-semibold text-white transition hover:bg-blue-800"
          >
            Check Request Status
          </button>
        </form>

        <Link
          href="/"
          className="mt-6 block text-center text-sm font-medium text-blue-800 hover:underline"
        >
          ← Back to Home
        </Link>
      </div>
    </main>
  );
}
