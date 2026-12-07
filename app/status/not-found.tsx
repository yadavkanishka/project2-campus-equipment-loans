
import Link from "next/link";

export default function StatusNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mb-5 text-5xl">🔎</div>

        <h1 className="text-2xl font-bold text-slate-950">
          Request Not Found
        </h1>

        <p className="mt-4 leading-7 text-slate-600">
          We couldn't find a request with that tracking code.
          Please check your code and try again.
        </p>

        <Link
          href="/status"
          className="mt-7 inline-block rounded-lg bg-blue-900 px-6 py-3 font-semibold text-white hover:bg-blue-800"
        >
          Try Again
        </Link>

        <Link
          href="/"
          className="mt-5 block text-sm font-medium text-blue-800 hover:underline"
        >
          ← Back to Home
        </Link>
      </div>
    </main>
  );
}
