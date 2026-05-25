import { useEffect, useMemo, useState } from "react";
import type { Patient } from "../types/patient";
import { getCommandCenterWorkqueue } from "../services/api";

type ClaimStatus =
  | "READY"
  | "BLOCKED"
  | "REJECTED"
  | "DENIED"
  | "PAID"
  | "MANUAL_REVIEW";

type ClaimRow = {
  claimId: number;
  claimNumber: string;
  patientMrNo: string;
  patientName: string;
  payor: string;
  amount: number;
  status: ClaimStatus;
  exceptionReason: string;
  nextBestAction: string;
  owner: string;
  aging: string;
  scenario: string;
  confidence: number;
};

const fallbackRows: ClaimRow[] = [
  {
    claimId: 999,
    claimNumber: "CLM-DEMO",
    patientMrNo: "MR-DEMO",
    patientName: "Demo Patient",
    payor: "Demo Health Plan",
    amount: 150,
    status: "READY",
    exceptionReason: "READY_FOR_PROCESSING",
    nextBestAction: "Process claim",
    owner: "Automation Agent",
    aging: "1h",
    scenario: "Ready",
    confidence: 95,
  },
];

function statusClass(status?: ClaimStatus | string) {
  switch (status) {
    case "READY":
      return "bg-blue-100 text-blue-700";
    case "BLOCKED":
      return "bg-rose-100 text-rose-700";
    case "REJECTED":
      return "bg-amber-100 text-amber-700";
    case "DENIED":
      return "bg-red-100 text-red-700";
    case "PAID":
      return "bg-emerald-100 text-emerald-700";
    case "MANUAL_REVIEW":
      return "bg-violet-100 text-violet-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

function KpiCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      <div className="text-xs uppercase tracking-wide text-slate-500">
        {label}
      </div>
      <div className="mt-2 text-3xl font-bold text-slate-900">{value}</div>
    </div>
  );
}

export default function ClaimsCommandCenter({
  onOpenWorkbench,
}: {
  onOpenWorkbench: (patient?: Patient) => void;
}) {
  const [rows, setRows] = useState<ClaimRow[]>([]);
  const [selected, setSelected] = useState<ClaimRow | null>(null);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState("ALL");
  const [payor, setPayor] = useState("ALL");
  const [scenario, setScenario] = useState("ALL");

  const loadWorkqueue = async () => {
    try {
      setLoading(true);
      const data = await getCommandCenterWorkqueue();

      if (Array.isArray(data) && data.length > 0) {
        setRows(data as ClaimRow[]);
        setSelected(data[0] as ClaimRow);
      } else {
        setRows(fallbackRows);
        setSelected(fallbackRows[0]);
      }
    } catch (error) {
      console.error("Command Center API failed:", error);
      setRows(fallbackRows);
      setSelected(fallbackRows[0]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkqueue();
  }, []);

  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      return (
        (status === "ALL" || r.status === status) &&
        (payor === "ALL" || r.payor === payor) &&
        (scenario === "ALL" || r.scenario === scenario)
      );
    });
  }, [rows, status, payor, scenario]);

  const kpis = useMemo(() => {
    return {
      total: rows.length,
      ready: rows.filter((r) => r.status === "READY").length,
      blocked: rows.filter((r) => r.status === "BLOCKED").length,
      rejected: rows.filter((r) => r.status === "REJECTED").length,
      denied: rows.filter((r) => r.status === "DENIED").length,
      paid: rows.filter((r) => r.status === "PAID").length,
      paymentPending: rows.filter(
        (r) => r.exceptionReason === "PAYMENT_PENDING",
      ).length,
      manual: rows.filter((r) => r.status === "MANUAL_REVIEW").length,
    };
  }, [rows]);

  const payorOptions = useMemo(() => {
    return Array.from(new Set(rows.map((r) => r.payor))).filter(Boolean);
  }, [rows]);

  const scenarioOptions = useMemo(() => {
    return Array.from(new Set(rows.map((r) => r.scenario))).filter(Boolean);
  }, [rows]);

  const openDemoWorkbench = () => {
    if (!selected) return;

    onOpenWorkbench({
      id: selected.patientMrNo,
      mrNo: selected.patientMrNo,
      name: selected.patientName,
      dob: "1985-01-01",
      gender: "F",
      phone: "",
      email: "",
    } as Patient);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="mx-auto max-w-[1500px] space-y-4">
        <div className="rounded-[28px] bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-900 p-5 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-blue-200">
                Claims Automation
              </div>
              <h1 className="mt-2 text-3xl font-bold">Command Center</h1>
              <p className="mt-1 text-sm text-slate-200">
                Live claim workqueue with exception triage, ownership, aging,
                and next best action.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={loadWorkqueue}
                className="rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
              >
                Refresh
              </button>

              <button
                onClick={() => onOpenWorkbench()}
                className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900"
              >
                Patient Search / Workbench
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-8">
          <KpiCard label="Total Claims" value={kpis.total} />
          <KpiCard label="Ready" value={kpis.ready} />
          <KpiCard label="Blocked" value={kpis.blocked} />
          <KpiCard label="Rejected" value={kpis.rejected} />
          <KpiCard label="Denied" value={kpis.denied} />
          <KpiCard label="Paid" value={kpis.paid} />
          <KpiCard label="Payment Pending" value={kpis.paymentPending} />
          <KpiCard label="Manual Review" value={kpis.manual} />
        </div>

        <div className="grid gap-4 xl:grid-cols-[1.8fr_0.8fr]">
          <div className="rounded-3xl border bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Workqueue
                </h2>
                <p className="text-sm text-slate-500">
                  Claims loaded from backend command-center API.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="rounded-xl border px-3 py-2 text-sm"
                >
                  <option value="ALL">All Status</option>
                  <option value="READY">Ready</option>
                  <option value="BLOCKED">Blocked</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="DENIED">Denied</option>
                  <option value="PAID">Paid</option>
                  <option value="MANUAL_REVIEW">Manual Review</option>
                </select>

                <select
                  value={payor}
                  onChange={(e) => setPayor(e.target.value)}
                  className="rounded-xl border px-3 py-2 text-sm"
                >
                  <option value="ALL">All Payors</option>
                  {payorOptions.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>

                <select
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                  className="rounded-xl border px-3 py-2 text-sm"
                >
                  <option value="ALL">All Scenarios</option>
                  {scenarioOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="py-12 text-center text-sm text-slate-500">
                Loading command center...
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                      <th className="px-3 py-3">Claim ID</th>
                      <th className="px-3 py-3">Patient MRN</th>
                      <th className="px-3 py-3">Payor</th>
                      <th className="px-3 py-3">Amount</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3">Exception Reason</th>
                      <th className="px-3 py-3">Next Best Action</th>
                      <th className="px-3 py-3">Owner</th>
                      <th className="px-3 py-3">SLA / Aging</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRows.map((row) => (
                      <tr
                        key={row.claimId}
                        onClick={() => setSelected(row)}
                        className={`cursor-pointer border-b hover:bg-blue-50 ${
                          selected?.claimId === row.claimId ? "bg-blue-50" : ""
                        }`}
                      >
                        <td className="px-3 py-3 font-semibold text-slate-900">
                          {row.claimNumber || row.claimId}
                        </td>
                        <td className="px-3 py-3">{row.patientMrNo}</td>
                        <td className="px-3 py-3">{row.payor}</td>
                        <td className="px-3 py-3">${row.amount ?? 0}</td>
                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(
                              row.status,
                            )}`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-3 py-3">{row.exceptionReason}</td>
                        <td className="px-3 py-3">{row.nextBestAction}</td>
                        <td className="px-3 py-3">{row.owner}</td>
                        <td className="px-3 py-3">{row.aging}</td>
                      </tr>
                    ))}

                    {filteredRows.length === 0 && (
                      <tr>
                        <td
                          colSpan={9}
                          className="px-3 py-10 text-center text-sm text-slate-500"
                        >
                          No claims match selected filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    AI Workflow Panel
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Phase-1 deterministic AI orchestration layer.
                  </p>
                </div>

                {selected && (
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(
                      selected.status,
                    )}`}
                  >
                    {selected.status}
                  </span>
                )}
              </div>

              {selected ? (
                <div className="mt-4 space-y-3">
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <div className="text-xs uppercase text-slate-500">
                      Selected Claim
                    </div>
                    <div className="mt-1 font-semibold text-slate-900">
                      {selected.claimNumber} · {selected.patientName}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-3">
                    <div className="text-xs uppercase text-slate-500">
                      AI Recommended Action
                    </div>
                    <div className="mt-1 font-semibold text-slate-900">
                      {selected.nextBestAction}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-3">
                    <div className="text-xs uppercase text-slate-500">
                      Auto-triage Exception
                    </div>
                    <div className="mt-1 font-semibold text-slate-900">
                      {selected.exceptionReason}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-slate-50 p-3">
                      <div className="text-xs uppercase text-slate-500">
                        Suggested Owner
                      </div>
                      <div className="mt-1 font-semibold">{selected.owner}</div>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-3">
                      <div className="text-xs uppercase text-slate-500">
                        Confidence
                      </div>
                      <div className="mt-1 font-semibold">
                        {selected.confidence}%
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-3 text-sm text-indigo-900">
                    <div className="font-semibold">Workflow Trace</div>
                    <div className="mt-1">
                      Intake Agent → Validation Agent → Resolution Agent →
                      Tracking Agent → Analytics Agent
                    </div>
                  </div>

                  <button
                    onClick={openDemoWorkbench}
                    className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Open Workbench
                  </button>
                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-dashed p-6 text-center text-sm text-slate-500">
                  Select a claim to view AI triage.
                </div>
              )}
            </div>

            <div className="rounded-3xl border bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">Agent Pipeline</h3>
              <p className="mt-1 text-sm text-slate-500">
                Phase-1 deterministic orchestration for claims automation.
              </p>

              <div className="mt-4 space-y-2 text-sm">
                {[
                  "Intake Agent: imports T-1 claims",
                  "Validation Agent: detects coding and eligibility issues",
                  "Resolution Agent: assigns reason code and owner",
                  "Tracking Agent: follows claim timeline and aging",
                  "Analytics Agent: updates KPIs and workqueue",
                ].map((step, index) => (
                  <div
                    key={step}
                    className="flex gap-3 rounded-2xl border bg-slate-50 p-3"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                      {index + 1}
                    </div>
                    <div className="text-slate-700">{step}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">
                Reason Code Rules
              </h3>
              <div className="mt-3 space-y-2 text-sm text-slate-600">
                <div>Missing CPT → REJECTED / VALIDATION_ERROR</div>
                <div>Coverage inactive → DENIED / COVERAGE_INACTIVE</div>
                <div>CPT 99999 → DENIED / SERVICE_NOT_COVERED</div>
                <div>Patient due &gt; 0 → PAYMENT_PENDING</div>
                <div>Paid + patient due 0 → COMPLETE</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
