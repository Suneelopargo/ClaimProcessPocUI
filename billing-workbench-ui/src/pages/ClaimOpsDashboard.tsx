import { useMemo, useState } from "react";
import ClaimValidationWorkbench from "./ClaimValidationWorkbench";
import type { ClaimRecord } from "./ClaimValidationWorkbench";

type ClaimStatus =
  | "DOCUMENT_VALIDATION"
  | "READY"
  | "BLOCKED"
  | "SUBMITTED"
  | "APPROVED";

const initialClaims: ClaimRecord[] = [
  {
    id: "IND-CLM-2026-00047",
    patientName: "Ramesh Kumar",
    mrn: "IPD-2026-00047",
    payerCode: "TOKEN_INSURANCE",
    payerName: "Token Insurance",
    caseType: "Appendectomy",
    amount: 84750,
    readiness: 0,
    status: "DOCUMENT_VALIDATION",
    missingDocs: [],
    extractedEvidence: [],
    remarks: ["Awaiting document scan and validation."],
  },
  {
    id: "IND-CLM-2026-00082",
    patientName: "Sita Devi",
    mrn: "IPD-2026-00082",
    payerCode: "MEDIASSIST_TPA",
    payerName: "MediAssist TPA",
    caseType: "Right Knee Replacement",
    amount: 245600,
    readiness: 0,
    status: "DOCUMENT_VALIDATION",
    missingDocs: [
      "Patient Consent Form",
      "Detailed Bill Breakup",
    ],
    extractedEvidence: [],
    remarks: ["Awaiting JPEG evidence scan."],
  },
];

function badge(status: ClaimStatus) {
  if (status === "READY" || status === "APPROVED") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (status === "SUBMITTED") {
    return "bg-blue-100 text-blue-700";
  }

  if (status === "DOCUMENT_VALIDATION") {
    return "bg-amber-100 text-amber-700";
  }

  return "bg-rose-100 text-rose-700";
}

export default function ClaimOpsDashboard() {
  const [claims, setClaims] =
    useState<ClaimRecord[]>(initialClaims);

  const [selectedClaimId, setSelectedClaimId] =
    useState<string | null>(null);

  const selectedClaim =
    claims.find((c) => c.id === selectedClaimId) || null;

  const kpis = useMemo(
    () => ({
      total: claims.length,
      ready: claims.filter((c) => c.status === "READY").length,
      blocked: claims.filter((c) => c.status === "BLOCKED").length,
      approved: claims.filter((c) => c.status === "APPROVED").length,
    }),
    [claims],
  );

  const updateClaim = (updatedClaim: ClaimRecord) => {
    setClaims((prev) =>
      prev.map((claim) =>
        claim.id === updatedClaim.id
          ? updatedClaim
          : claim,
      ),
    );
  };

  const submitToPortal = async (
    claim: ClaimRecord,
  ) => {
    const endpoint =
      claim.payerCode === "TOKEN_INSURANCE"
        ? "http://localhost:8090/api/demo/india-claims/portal/submit"
        : "http://localhost:8090/api/demo/india-claims/portal/submit/MEDIASSIST_TPA";

    const res = await fetch(endpoint, {
      method: "POST",
    });

    const data = await res.json();

    updateClaim({
      ...claim,
      status: "APPROVED",
      readiness: 100,
      remarks: [
        "Portal submission completed.",
        `Portal status: ${data?.result?.portalStatus || "APPROVED"}`,
        `Reason: ${
          data?.result?.portalReason ||
          "Claim approved for settlement."
        }`,
      ],
    });
  };

  if (selectedClaim) {
    return (
      <ClaimValidationWorkbench
        claim={selectedClaim}
        onBack={() => setSelectedClaimId(null)}
        onClaimUpdate={updateClaim}
        onSubmitToPortal={submitToPortal}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="mx-auto max-w-[1500px] space-y-4">
        <div className="rounded-3xl bg-slate-950 p-5 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-blue-200">
                India Claims Processing
              </div>

              <h1 className="mt-1 text-2xl font-bold">
                Claims Operations Dashboard
              </h1>

              <p className="mt-1 text-sm text-slate-300">
                Multi-payer claim readiness, validation workflow,
                stakeholder coordination and portal automation.
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center text-sm">
              <Kpi label="Total" value={kpis.total} />
              <Kpi label="Ready" value={kpis.ready} />
              <Kpi label="Blocked" value={kpis.blocked} />
              <Kpi label="Approved" value={kpis.approved} />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border bg-white p-4 shadow-sm">
          <div className="mb-4">
            <h2 className="font-semibold text-slate-900">
              Inpatient Claims Queue
            </h2>

            <p className="text-sm text-slate-500">
              Select a patient claim to open validation workbench.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                  <th className="px-3 py-3">Patient</th>
                  <th className="px-3 py-3">Payer</th>
                  <th className="px-3 py-3">Case</th>
                  <th className="px-3 py-3">Amount</th>
                  <th className="px-3 py-3">Readiness</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {claims.map((claim) => {
                  const canSubmit =
                    claim.status === "READY" &&
                    claim.readiness === 100;

                  return (
                    <tr
                      key={claim.id}
                      className="border-b hover:bg-slate-50"
                    >
                      <td className="px-3 py-3">
                        <div className="font-semibold text-slate-900">
                          {claim.patientName}
                        </div>

                        <div className="text-xs text-slate-500">
                          {claim.mrn}
                        </div>
                      </td>

                      <td className="px-3 py-3">
                        {claim.payerName}
                      </td>

                      <td className="px-3 py-3">
                        {claim.caseType}
                      </td>

                      <td className="px-3 py-3">
                        ₹ {claim.amount.toLocaleString()}
                      </td>

                      <td className="px-3 py-3">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full bg-blue-600"
                            style={{
                              width: `${claim.readiness}%`,
                            }}
                          />
                        </div>

                        <div className="mt-1 text-xs font-semibold">
                          {claim.readiness}%
                        </div>
                      </td>

                      <td className="px-3 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge(
                            claim.status,
                          )}`}
                        >
                          {claim.status}
                        </span>
                      </td>

                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() =>
                              setSelectedClaimId(claim.id)
                            }
                            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Open Claim
                          </button>

                          <button
                            disabled={!canSubmit}
                            className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Submit Enabled
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl bg-white/10 px-4 py-2">
      <div className="text-xs text-slate-300">
        {label}
      </div>

      <div className="text-xl font-bold">
        {value}
      </div>
    </div>
  );
}