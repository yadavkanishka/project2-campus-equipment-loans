import { requireRole } from "@/lib/permissions";
import { logout } from "@/app/login/actions";

// Depot Staff dashboard.
export default async function DepotPage() {
  const session = await requireRole("Depot Staff");

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-bold uppercase tracking-wider text-blue-800">
          Campus AV Services
        </p>

        <h1 className="mt-3 text-3xl font-bold text-slate-950">
          Depot Staff Dashboard
        </h1>

        <p className="mt-3 text-slate-600">
          Welcome, {session.username}. Manage equipment pickups,
          returns, and loan handovers.
        </p>

        <form action={logout} className="mt-6">
            <button
                type="submit"
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
                Logout
            </button>
        </form>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Equipment Pickups
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              View approved requests and record equipment pickups.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Equipment Returns
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Record returned equipment and update loan records.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
