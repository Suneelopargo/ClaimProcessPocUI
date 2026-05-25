import { useEffect, useMemo, useState } from "react";

type RequiredDocument = {
  code: string;
  name: string;
  mandatory: boolean;
  blocking: boolean;
  weight: number;
};

type RuleItem = {
  code?: string;
  name?: string;
  severity?: string;
};

type PayerRule = {
  payerCode: string;
  payerName: string;
  portalType: string;
  description: string;
  requiredDocuments: RequiredDocument[];
  dateValidationRules?: RuleItem[];
  surgicalDateValidationRules?: RuleItem[];
  dependencyValidationRules?: DependencyRule[];
  validationRules?: string[];
};

type DependencyRule = {
  code: string;
  name: string;
  ifDocumentPresent?: string;
  thenDocumentRequired?: string;
  ifClaimHasProcedure?: boolean;
  severity: string;
};

const AVAILABLE_DOCUMENTS = [
  "DISCHARGE_SUMMARY",
  "FINAL_HOSPITAL_BILL",
  "DETAILED_BILL_BREAKUP",
  "PHARMACY_BILL",
  "LAB_REPORTS",
  "DOCTOR_PRESCRIPTION",
  "CLAIM_FORM",
  "OPERATION_THEATRE_NOTES",
];

function badgeClass(value: string) {
  if (value === "PASS" || value === "LOW")
    return "bg-emerald-100 text-emerald-700";
  if (value === "WARNING" || value === "MEDIUM")
    return "bg-amber-100 text-amber-700";
  return "bg-rose-100 text-rose-700";
}

export default function MultiPayerReadinessPage() {
  const [payerRules, setPayerRules] = useState<PayerRule[]>([]);
  const [selectedPayerCode, setSelectedPayerCode] = useState("");
  const [availableDocs, setAvailableDocs] =
    useState<string[]>(AVAILABLE_DOCUMENTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPayerRules();
  }, []);

  const loadPayerRules = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        "http://localhost:8090/api/demo/india-claims/payer-rules",
      );

      if (!res.ok) {
        throw new Error("Failed to load payer rules");
      }

      const data = await res.json();
      setPayerRules(data);

      if (Array.isArray(data) && data.length > 0) {
        setSelectedPayerCode(data[0].payerCode);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const selectedPayer = useMemo(() => {
    return payerRules.find((p) => p.payerCode === selectedPayerCode) || null;
  }, [payerRules, selectedPayerCode]);

  const checklist = useMemo(() => {
    if (!selectedPayer) return [];

    return selectedPayer.requiredDocuments.map((doc) => {
      const present = availableDocs.includes(doc.code);

      return {
        ...doc,
        present,
        status: present
          ? "PASS"
          : doc.blocking
            ? "BLOCKING_MISSING"
            : "MISSING",
      };
    });
  }, [selectedPayer, availableDocs]);

  const dependencyResults = useMemo(() => {
    if (!selectedPayer) return [];

    const hasProcedure = true; // demo case is inpatient surgery case

    return (selectedPayer.dependencyValidationRules || []).map((rule) => {
      let triggered = false;

      if (rule.ifDocumentPresent) {
        triggered = availableDocs.includes(rule.ifDocumentPresent);
      }

      if (rule.ifClaimHasProcedure) {
        triggered = hasProcedure;
      }

      const passed =
        !triggered || availableDocs.includes(rule.thenDocumentRequired || "");

      return {
        ...rule,
        triggered,
        passed,
        status: passed
          ? "PASS"
          : rule.severity === "BLOCKING"
            ? "BLOCKING_FAIL"
            : "WARNING_FAIL",
      };
    });
  }, [selectedPayer, availableDocs]);

  const readinessScore = useMemo(() => {
    if (!selectedPayer || checklist.length === 0) return 0;

    const totalWeight = checklist.reduce((sum, d) => sum + (d.weight || 0), 0);
    const passedWeight = checklist
      .filter((d) => d.present)
      .reduce((sum, d) => sum + (d.weight || 0), 0);

    if (totalWeight === 0) return 0;

    return Math.round((passedWeight / totalWeight) * 100);
  }, [selectedPayer, checklist]);

  const blockingMissing = checklist.filter((d) => !d.present && d.blocking);
  const missingDocs = checklist.filter((d) => !d.present);
  const blockingDependencyFailures = dependencyResults.filter(
    (r) => r.triggered && !r.passed && r.severity === "BLOCKING",
  );

  const canSubmit =
    blockingMissing.length === 0 && blockingDependencyFailures.length === 0;
  const riskLevel =
    readinessScore >= 90 && canSubmit
      ? "LOW"
      : readinessScore >= 70 && canSubmit
        ? "MEDIUM"
        : "HIGH";

  const toggleDocument = (code: string) => {
    setAvailableDocs((prev) =>
      prev.includes(code) ? prev.filter((x) => x !== code) : [...prev, code],
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 p-6">
        <div className="text-sm text-slate-500">Loading payer rules...</div>
      </div>
    );
  }

  if (!selectedPayer) {
    return (
      <div className="min-h-screen bg-slate-100 p-6">
        <div className="text-sm text-rose-600">No payer rules found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="mx-auto max-w-[1500px] space-y-4">
        <div className="rounded-[28px] bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-900 p-6 text-white shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-blue-200">
                Phase-2 Extended POC
              </div>
              <h1 className="mt-2 text-3xl font-bold">
                Multi-Payer Claim Readiness
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-slate-200">
                Payer-specific checklist validation, document completeness,
                chronology rules, readiness scoring, and submission blocking.
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-4">
              <div className="text-xs uppercase text-slate-300">
                Selected Payer
              </div>
              <select
                value={selectedPayerCode}
                onChange={(e) => setSelectedPayerCode(e.target.value)}
                className="mt-2 rounded-xl border border-white/20 bg-slate-900 px-4 py-2 text-sm text-white"
              >
                {payerRules.map((p) => (
                  <option key={p.payerCode} value={p.payerCode}>
                    {p.payerName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <div className="rounded-3xl border bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">
                    Payer Checklist Validation
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {selectedPayer.description}
                  </p>
                </div>

                <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {selectedPayer.portalType}
                </span>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                      <th className="px-3 py-3">Document</th>
                      <th className="px-3 py-3">Mandatory</th>
                      <th className="px-3 py-3">Blocking</th>
                      <th className="px-3 py-3">Weight</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3">Demo Toggle</th>
                    </tr>
                  </thead>

                  <tbody>
                    {checklist.map((doc) => (
                      <tr key={doc.code} className="border-b">
                        <td className="px-3 py-3 font-semibold text-slate-900">
                          {doc.name}
                        </td>
                        <td className="px-3 py-3">
                          {doc.mandatory ? "Yes" : "No"}
                        </td>
                        <td className="px-3 py-3">
                          {doc.blocking ? "Yes" : "No"}
                        </td>
                        <td className="px-3 py-3">{doc.weight}%</td>
                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              doc.present
                                ? "bg-emerald-100 text-emerald-700"
                                : doc.blocking
                                  ? "bg-rose-100 text-rose-700"
                                  : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {doc.present
                              ? "PRESENT"
                              : doc.blocking
                                ? "BLOCKING MISSING"
                                : "MISSING"}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <button
                            onClick={() => toggleDocument(doc.code)}
                            className="rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
                          >
                            {doc.present ? "Remove" : "Add"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {missingDocs.length > 0 && (
                <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <div className="font-semibold text-amber-900">
                    Missing Documents
                  </div>
                  <div className="mt-2 space-y-1 text-sm text-amber-800">
                    {missingDocs.map((d) => (
                      <div key={d.code}>
                        {d.blocking ? "🚫" : "⚠️"} {d.name}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-3xl border bg-white p-5 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-900">
                Chronology / Date Validation Rules
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Demonstrates payer-specific date consistency expectations across
                documents.
              </p>

              <div className="mt-5 space-y-2">
                {(selectedPayer.dateValidationRules || []).map((rule) => (
                  <div
                    key={rule.code || rule.name}
                    className="flex items-start justify-between gap-3 rounded-2xl border bg-slate-50 p-4"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">
                        {rule.name}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {rule.code}
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass(rule.severity || "WARNING")}`}
                    >
                      {rule.severity || "WARNING"}
                    </span>
                  </div>
                ))}

                {(selectedPayer.surgicalDateValidationRules || []).map(
                  (rule) => (
                    <div
                      key={rule.code || rule.name}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50 p-4"
                    >
                      <div>
                        <div className="font-semibold text-indigo-900">
                          {rule.name}
                        </div>
                        <div className="mt-1 text-xs text-indigo-500">
                          {rule.code}
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass(rule.severity || "WARNING")}`}
                      >
                        {rule.severity || "WARNING"}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
          <div className="rounded-3xl border bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">
              Cross-Document Dependency Validation
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Validates payer-specific document relationships before submission.
            </p>

            <div className="mt-5 space-y-2">
              {dependencyResults.map((rule) => (
                <div
                  key={rule.code}
                  className={`flex items-start justify-between gap-3 rounded-2xl border p-4 ${
                    rule.passed
                      ? "border-emerald-200 bg-emerald-50"
                      : rule.severity === "BLOCKING"
                        ? "border-rose-200 bg-rose-50"
                        : "border-amber-200 bg-amber-50"
                  }`}
                >
                  <div>
                    <div
                      className={`font-semibold ${
                        rule.passed
                          ? "text-emerald-900"
                          : rule.severity === "BLOCKING"
                            ? "text-rose-900"
                            : "text-amber-900"
                      }`}
                    >
                      {rule.passed ? "✓" : "✕"} {rule.name}
                    </div>

                    <div className="mt-1 text-xs text-slate-500">
                      {rule.code}
                    </div>

                    {!rule.passed && (
                      <div className="mt-2 text-sm text-slate-700">
                        Required document missing:{" "}
                        <b>{rule.thenDocumentRequired}</b>
                      </div>
                    )}
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      rule.passed
                        ? "bg-emerald-100 text-emerald-700"
                        : rule.severity === "BLOCKING"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {rule.passed ? "PASS" : rule.severity}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="rounded-3xl border bg-white p-5 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-900">
                Readiness Decision
              </h2>

              <div className="mt-5 rounded-3xl bg-slate-50 p-5 text-center">
                <div className="text-xs uppercase text-slate-500">
                  Claim Readiness Score
                </div>
                <div className="mt-2 text-5xl font-bold text-slate-900">
                  {readinessScore}%
                </div>
              </div>

              <div className="mt-4 grid gap-3">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <div className="text-xs uppercase text-slate-500">
                    Submission Risk
                  </div>
                  <span
                    className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badgeClass(riskLevel)}`}
                  >
                    {riskLevel}
                  </span>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4">
                  <div className="text-xs uppercase text-slate-500">
                    Submission Decision
                  </div>
                  <div
                    className={`mt-2 text-lg font-bold ${
                      canSubmit ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {canSubmit ? "READY TO SUBMIT" : "BLOCKED"}
                  </div>
                </div>

                {!canSubmit && (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
                    <div className="font-semibold text-rose-900">
                      Blocking Missing Documents
                    </div>
                    {blockingDependencyFailures.length > 0 && (
                      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
                        <div className="font-semibold text-rose-900">
                          Blocking Dependency Failures
                        </div>
                        <div className="mt-2 space-y-1 text-sm text-rose-800">
                          {blockingDependencyFailures.map((r) => (
                            <div key={r.code}>• {r.name}</div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="mt-2 space-y-1 text-sm text-rose-800">
                      {blockingMissing.map((d) => (
                        <div key={d.code}>• {d.name}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">Why this matters</h3>
              <div className="mt-3 space-y-2 text-sm text-slate-600">
                <div>
                  ✓ Validates payer-specific checklist before submission
                </div>
                <div>✓ Reduces missing-document rejection risk</div>
                <div>✓ Demonstrates configurable payer onboarding</div>
                <div>✓ Supports chronology/date validation</div>
                <div>
                  ✓ Blocks portal submission when critical docs are missing
                </div>
              </div>
            </div>

            <div className="rounded-3xl border bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">
                Portal Adapter Mapping
              </h3>
              <div className="mt-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
                Selected payer <b>{selectedPayer.payerName}</b> maps to portal
                adapter <b>{selectedPayer.portalType}</b>.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
