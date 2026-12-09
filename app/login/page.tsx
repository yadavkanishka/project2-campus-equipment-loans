
import { Suspense } from "react";
import Link from "next/link";
import { login } from "./actions";

interface LoginPageProps {
  searchParams: Promise<{
    error?: string;
  }>;
}

// Display the login page.
export default function LoginPage({
  searchParams,
}: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50">
          Loading login...
        </main>
      }
    >
      <LoginForm searchParams={searchParams} />
    </Suspense>
  );
}

// Display the login form and any authentication errors.
async function LoginForm({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-800">
            Campus AV Services
          </p>

          <h1 className="mt-4 text-3xl font-bold text-slate-950">
            Staff Login
          </h1>

          <p className="mt-3 text-slate-600">
            Sign in to manage campus equipment loans.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            Invalid username or password. Please try again.
          </div>
        )}

        <form action={login} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="username"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Username
            </label>

            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
              placeholder="Enter your username"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-800 px-4 py-3 font-semibold text-white transition hover:bg-blue-900"
          >
            Sign In
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Authorized Coordinator and Depot Staff only.
        </p>

        <div className="mt-4 text-center">
          <Link
            href="/"
            className="text-sm font-semibold text-blue-800 transition hover:text-blue-950 hover:underline"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
