import { requireRole } from "@/lib/permissions";
import { logout } from "@/app/login/actions";

// Coordinator dashboard.
export default async function CoordinatorPage() {
  const session = await requireRole("Coordinator");

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-bold uppercase tracking-wider text-blue-800">
          Campus AV Services
        </p>

        <h1 className="mt-3 text-3xl font-bold text-slate-950">
          Coordinator Dashboard
        </h1>

        <p className="mt-3 text-slate-600">
          Welcome, {session.username}. Manage equipment loan requests
          and coordinate campus equipment availability.
        </p>
        <form action={logout} className="mt-6">
            <button
                type="submit"
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
                Logout
            </button>
        </form>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Loan Requests
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Review incoming equipment requests.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Approvals
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Approve or deny requests with a reason.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Equipment
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Review the campus equipment inventory.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
