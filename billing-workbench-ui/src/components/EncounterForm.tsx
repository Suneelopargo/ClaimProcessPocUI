import { useState } from "react";
import { createEncounter } from "../services/api";
import type { Patient } from "../types/patient";

const CPT_OPTIONS = [
  { code: "99213", desc: "Office Visit (Level 3)", amount: 150 },
  { code: "99214", desc: "Office Visit (Level 4)", amount: 200 },
];

export default function EncounterForm({
  patient,
  setEncounterId,
}: {
  patient: Patient;
  setEncounterId: (id: number | null) => void;
}) {
  const [provider, setProvider] = useState("Dr. Smith");
  const [visitType, setVisitType] = useState("Office Visit");
  const [cpt, setCpt] = useState(CPT_OPTIONS[0]);
  const [icd, setIcd] = useState("J10.1");
  const [loading, setLoading] = useState(false);
  const [successId, setSuccessId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const handleSubmit = async () => {
    setLoading(true);
    setMessage("");

    try {
      const res = await createEncounter({
        patientMrNo: patient.mrNo || patient.id,
        patientName: patient.name,
        visitType,
        providerName: provider,
        serviceDate: new Date().toISOString().slice(0, 10),
        charges: [
          {
            cptCode: cpt.code,
            icd10Code: icd,
            description: cpt.desc,
            units: 1,
            amount: cpt.amount,
          },
        ],
      });

      setSuccessId(res);
      setEncounterId(res);
      setMessage("Encounter created successfully.");
    } catch (error: any) {
      setMessage(error?.message || "Failed to create encounter.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Encounter</h2>
      <p className="mt-1 text-sm text-slate-500">
        Capture visit details and create billable charges.
      </p>

      <div className="mt-4">
        <label className="text-sm text-slate-600">Provider</label>
        <input
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
          className="mt-1 w-full rounded-lg border p-2"
        />
      </div>

      <div className="mt-3">
        <label className="text-sm text-slate-600">Visit Type</label>
        <input
          value={visitType}
          onChange={(e) => setVisitType(e.target.value)}
          className="mt-1 w-full rounded-lg border p-2"
        />
      </div>

      <div className="mt-3">
        <label className="text-sm text-slate-600">CPT Code</label>
        <select
          className="mt-1 w-full rounded-lg border p-2"
          value={cpt.code}
          onChange={(e) =>
            setCpt(CPT_OPTIONS.find((x) => x.code === e.target.value)!)
          }
        >
          {CPT_OPTIONS.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} - {c.desc}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3">
        <label className="text-sm text-slate-600">ICD-10</label>
        <input
          value={icd}
          onChange={(e) => setIcd(e.target.value)}
          className="mt-1 w-full rounded-lg border p-2"
        />
      </div>

      <div className="mt-4 rounded-lg border bg-slate-50 p-3">
        <div className="text-sm text-slate-600">Charge Amount</div>
        <div className="text-lg font-semibold text-slate-900">${cpt.amount}</div>
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading}
        className="mt-5 w-full rounded-lg bg-blue-600 py-2 text-white disabled:opacity-70"
      >
        {loading ? "Saving..." : "Create Encounter"}
      </button>

      {successId && (
        <div className="mt-4 text-sm text-green-600">
          ✅ Encounter created (ID: {successId})
        </div>
      )}

      {message && (
        <div className="mt-3 text-sm text-slate-600">
          {message}
        </div>
      )}
    </div>
  );
}