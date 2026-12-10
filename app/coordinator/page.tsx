
import { connection } from "next/server";
import { Suspense } from "react";
import { requireRole } from "@/lib/permissions";
import { logout } from "@/app/login/actions";
import { getAllLoanRequests } from "@/lib/loanRequests";
import { isApiEnabled } from "@/lib/settings";
import RequestDecision from "@/components/coordinator/RequestDecision";
import ApiSettings from "@/components/ApiSettings";
import OverdueButton from "@/components/coordinator/OverdueButton";

// Coordinator dashboard.
export default function CoordinatorPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 px-6 py-12">
          <div className="mx-auto max-w-6xl">
            Loading Coordinator Dashboard...
          </div>
        </main>
      }
    >
      <CoordinatorContent />
    </Suspense>
  );
}

// Load protected Coordinator data inside Suspense.
async function CoordinatorContent() {
  await connection();

  const session = await requireRole("Coordinator");
  const requests = await getAllLoanRequests();
  const apiEnabled = isApiEnabled();

  // Dashboard summary counts.
  const totalRequests = requests.length;

  const pendingCount = requests.filter(
    (request) => request.status === "Pending"
  ).length;

  const awaitingPickupCount = requests.filter(
    (request) => request.status === "Approved"
  ).length;

  const deniedCount = requests.filter(
    (request) => request.status === "Denied"
  ).length;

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

        {/* Dashboard summary cards */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-600">
              Total Requests
            </h2>
            <p className="mt-3 text-3xl font-bold text-slate-950">
              {totalRequests}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-600">
              Pending Review
            </h2>
            <p className="mt-3 text-3xl font-bold text-amber-700">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-600">
              Awaiting Pickup
            </h2>
            <p className="mt-3 text-3xl font-bold text-blue-800">
              {awaitingPickupCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-600">
              Denied
            </h2>
            <p className="mt-3 text-3xl font-bold text-red-700">
              {deniedCount}
            </p>
          </div>
        </div>

        {/* Public API settings */}
        <section className="mt-10">
          <ApiSettings initialEnabled={apiEnabled} />
        </section>

        {/* All loan requests */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-slate-950">
            All Loan Requests
          </h2>

          <p className="mt-2 text-slate-600">
            Review equipment requests submitted by students and staff.
          </p>

          <div className="mt-6 space-y-4">
            {requests.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
                No loan requests have been submitted yet.
              </div>
            ) : (
              requests.map((request) => (
                <div
                  key={request.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {request.equipment_name}
                      </h3>

                      <p className="mt-1 text-sm text-slate-600">
                        Tracking Code: {request.tracking_code}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-sm font-semibold ${
                        request.status === "Pending"
                          ? "bg-amber-100 text-amber-800"
                          : request.status === "Approved"
                          ? "bg-green-100 text-green-800"
                          : request.status === "Denied"
                          ? "bg-red-100 text-red-800"
                          : request.status === "Picked Up"
                          ? "bg-blue-100 text-blue-800"
                          : request.status === "Returned"
                          ? "bg-purple-100 text-purple-800"
                          : request.status === "Overdue"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {request.status}
                    </span>
                  </div>

                  {/* Potential equipment conflict warning */}
                  {Boolean(request.has_potential_conflict) && (
                    <div className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4">
                      <p className="font-semibold text-amber-900">
                        Potential booking conflict
                      </p>

                      <p className="mt-1 text-sm text-amber-800">
                        This request overlaps with another pending or active request for the same equipment.
                      </p>

                      {request.conflict_tracking_code && (
                        <div className="mt-3 text-sm text-amber-900">
                          <p>
                            <strong>Conflicting request:</strong>{" "}
                            {request.conflict_tracking_code}
                          </p>
                          <p>
                            <strong>Requester:</strong>{" "}
                            {request.conflict_requester_name}
                          </p>
                          <p>
                            <strong>Dates:</strong>{" "}
                            {request.conflict_needed_from} to{" "}
                            {request.conflict_needed_until}
                          </p>
                        </div>
                      )}

                      <p className="mt-3 text-sm text-amber-800">
                        Please review both requests before making a decision.
                      </p>
                    </div>
                  )}

                  <RequestDecision
                    requestId={request.id}
                    status={request.status}
                  />

                  {request.status === "Picked Up" && (
                    <OverdueButton
                      requestId={request.id}
                      neededUntil={request.needed_until}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
