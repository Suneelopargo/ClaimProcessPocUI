import { useState } from "react";
import { checkEligibility } from "../services/api";
import type { Patient } from "../types/patient";

type EligibilityResponse = {
  mrNo?: string;
  patientName?: string;
  payerId?: string;
  payerName?: string;
  memberId?: string;
  coverageStatus?: string;
  copay?: number;
  deductibleRemaining?: number;
  coinsurance?: number;
  planStartDate?: string | null;
  planEndDate?: string | null;
  message?: string;
  source?: string;
  rawResponse?: string;
};

function MiniField({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="rounded-2xl border bg-slate-50 p-3">
      <div className="text-[11px] uppercase tracking-wide text-slate-500">
        {label}
      </div>
      <div className="mt-1 text-base font-semibold text-slate-900">
        {value !== null && value !== undefined && value !== "" ? value : "—"}
      </div>
    </div>
  );
}

export default function EligibilityPanel({
  patient,
  onEligibilityChecked,
}: {
  patient: Patient;
  onEligibilityChecked?: (result: {
    checked: boolean;
    status?: string;
  }) => void;
}) {
  const [payerId, setPayerId] = useState("00000");
  const [memberId, setMemberId] = useState("TEST123");
  const [coverageStatus, setCoverageStatus] = useState("ACTIVE");
  const [copay, setCopay] = useState("30");
  const [deductibleRemaining, setDeductibleRemaining] = useState("500");
  const [coinsurance, setCoinsurance] = useState("20");
  const [useExternal, setUseExternal] = useState(false);

  const [data, setData] = useState<EligibilityResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleCheck = async () => {
    setLoading(true);
    setMessage("");

    try {
      const payload = {
        mrNo: patient.mrNo || patient.id,
        patientName: patient.name,
        dob: patient.dob,
        gender: patient.gender,
        payerId,
        memberId,
        coverageStatus,
        copay: Number(copay),
        deductibleRemaining: Number(deductibleRemaining),
        coinsurance: Number(coinsurance),
        useExternal,
      };

      const res = await checkEligibility(payload);

      setData(res);
      setMessage("Eligibility check completed and stored successfully.");

      onEligibilityChecked?.({
        checked: true,
        status: res?.coverageStatus,
      });
    } catch (error: any) {
      setMessage(error?.message || "Eligibility check failed.");
    } finally {
      setLoading(false);
    }
  };

  const statusTone =
    data?.coverageStatus === "ACTIVE"
      ? "bg-emerald-100 text-emerald-700"
      : data?.coverageStatus === "INACTIVE"
      ? "bg-red-100 text-red-700"
      : "bg-slate-100 text-slate-700";

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Eligibility</h2>
          <p className="mt-1 text-sm text-slate-500">
            Check live/demo eligibility and override coverage details for scenario testing.
          </p>
        </div>

        {data?.coverageStatus ? (
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone}`}
          >
            {data.coverageStatus}
          </span>
        ) : null}
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-2xl border bg-slate-50 p-4">
          <div className="text-sm font-semibold text-slate-900">
            Patient Context
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <MiniField label="MRN" value={patient.mrNo || patient.id} />
            <MiniField label="Patient Name" value={patient.name} />
            <MiniField label="DOB" value={patient.dob} />
            <MiniField label="Gender" value={patient.gender} />
          </div>

          <div className="mt-4 border-t pt-4">
            <div className="text-sm font-semibold text-slate-900">
              Eligibility Inputs
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Payer ID
                </label>
                <input
                  value={payerId}
                  onChange={(e) => setPayerId(e.target.value)}
                  className="mt-1 w-full rounded-lg border p-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Member ID
                </label>
                <input
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  className="mt-1 w-full rounded-lg border p-2"
                />
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-xl border bg-white px-4 py-3">
              <input
                id="useExternal"
                type="checkbox"
                checked={useExternal}
                onChange={(e) => setUseExternal(e.target.checked)}
                className="h-4 w-4"
              />
              <label htmlFor="useExternal" className="text-sm text-slate-700">
                Use external eligibility source
              </label>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border p-4">
          <div className="text-sm font-semibold text-slate-900">
            Demo Eligibility Scenario
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Adjust values to simulate realistic eligibility outcomes.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Coverage Status
              </label>
              <select
                value={coverageStatus}
                onChange={(e) => setCoverageStatus(e.target.value)}
                className="mt-1 w-full rounded-lg border p-2"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Copay
              </label>
              <input
                type="number"
                value={copay}
                onChange={(e) => setCopay(e.target.value)}
                className="mt-1 w-full rounded-lg border p-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Deductible Remaining
              </label>
              <input
                type="number"
                value={deductibleRemaining}
                onChange={(e) => setDeductibleRemaining(e.target.value)}
                className="mt-1 w-full rounded-lg border p-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Coinsurance
              </label>
              <input
                type="number"
                value={coinsurance}
                onChange={(e) => setCoinsurance(e.target.value)}
                className="mt-1 w-full rounded-lg border p-2"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheck}
            disabled={loading}
            className="mt-4 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Checking Eligibility..." : "Check Eligibility"}
          </button>

          {message && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
              {message}
            </div>
          )}
        </div>
      </div>

      {data && (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-base font-semibold text-slate-900">
                Eligibility Result
              </div>
              <div className="mt-1 text-sm text-slate-500">
                Latest stored response used for downstream claim processing.
              </div>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone}`}
            >
              {data.coverageStatus || "UNKNOWN"}
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MiniField label="Payer" value={data.payerName} />
            <MiniField label="Member ID" value={data.memberId} />
            <MiniField label="Copay" value={data.copay} />
            <MiniField
              label="Deductible Remaining"
              value={data.deductibleRemaining}
            />
            <MiniField label="Coinsurance" value={data.coinsurance} />
            <MiniField label="Source" value={data.source} />
            <MiniField label="Plan Start" value={data.planStartDate} />
            <MiniField label="Plan End" value={data.planEndDate} />
          </div>

          {data.message ? (
            <div className="mt-4 rounded-xl border bg-white px-4 py-3 text-sm text-slate-700">
              <span className="font-medium">Message:</span> {data.message}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}