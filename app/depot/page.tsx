import { connection } from "next/server";
import { Suspense } from "react";
import { requireRole } from "@/lib/permissions";
import { logout } from "@/app/login/actions";
import { getDepotLoanRequests } from "@/lib/depot";
import PickupButton from "@/components/depot/PickupButton";
import ReturnButton from "@/components/depot/ReturnButton";

// Depot Staff dashboard.
export default function DepotPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 px-6 py-12">
          <div className="mx-auto max-w-6xl">
            Loading Depot Dashboard...
          </div>
        </main>
      }
    >
      <DepotContent />
    </Suspense>
  );
}

// Load protected Depot Staff data inside Suspense.
async function DepotContent() {
  // Wait for a real request before checking the user's session.
  await connection();

  const session = await requireRole("Depot Staff");
  const requests = await getDepotLoanRequests();

  const approvedRequests = requests.filter(
    (request) => request.status === "Approved"
  );

  // Include both Picked Up and Overdue requests.
  const returnRequests = requests.filter(
    (request) =>
      request.status === "Picked Up" ||
      request.status === "Overdue"
  );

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
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Logout
          </button>
        </form>

        {/* Summary cards */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Approved for Pickup
            </h2>

            <p className="mt-3 text-3xl font-bold text-blue-800">
              {approvedRequests.length}
            </p>

            <p className="mt-2 text-sm text-slate-600">
              Requests waiting for equipment pickup.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Awaiting Return / Overdue
            </h2>

            <p className="mt-3 text-3xl font-bold text-blue-800">
              {returnRequests.length}
            </p>

            <p className="mt-2 text-sm text-slate-600">
              Equipment currently checked out or overdue.
            </p>
          </div>
        </div>

        {/* Equipment pickups */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-slate-950">
            Equipment Pickups
          </h2>

          <p className="mt-2 text-slate-600">
            Review approved requests before handing over equipment.
          </p>

          <div className="mt-6 space-y-4">
            {approvedRequests.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
                No approved requests are waiting for pickup.
              </div>
            ) : (
              approvedRequests.map((request) => (
                <div
                  key={request.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {request.equipment_name}
                      </h3>

                      <p className="mt-1 text-sm text-slate-600">
                        Tracking Code: {request.tracking_code}
                      </p>
                    </div>

                    <span className="h-fit rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-800">
                      Approved
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <p className="text-sm text-slate-700">
                      <strong>Requester:</strong>{" "}
                      {request.requester_name}
                    </p>

                    <p className="text-sm text-slate-700">
                      <strong>Department:</strong>{" "}
                      {request.department}
                    </p>

                    <p className="text-sm text-slate-700">
                      <strong>Quantity:</strong> {request.quantity}
                    </p>

                    <p className="text-sm text-slate-700">
                      <strong>Loan dates:</strong>{" "}
                      {request.needed_from} to {request.needed_until}
                    </p>
                  </div>

                  <PickupButton requestId={request.id} />
                </div>
              ))
            )}
          </div>
        </section>

        {/* Equipment returns */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-slate-950">
            Equipment Returns
          </h2>

          <p className="mt-2 text-slate-600">
            Review equipment that has been picked up or is overdue
            and awaiting return.
          </p>

          <div className="mt-6 space-y-4">
            {returnRequests.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
                No equipment is currently awaiting return.
              </div>
            ) : (
              returnRequests.map((request) => (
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
                        request.status === "Overdue"
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {request.status}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <p className="text-sm text-slate-700">
                      <strong>Requester:</strong>{" "}
                      {request.requester_name}
                    </p>

                    <p className="text-sm text-slate-700">
                      <strong>Department:</strong>{" "}
                      {request.department}
                    </p>

                    <p className="text-sm text-slate-700">
                      <strong>Quantity:</strong> {request.quantity}
                    </p>

                    <p className="text-sm text-slate-700">
                      <strong>Return date:</strong>{" "}
                      {request.needed_until}
                    </p>
                  </div>

                  <ReturnButton requestId={request.id} />
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
