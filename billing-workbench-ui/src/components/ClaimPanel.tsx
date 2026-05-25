import { useState } from "react";
import {
  createClaim,
  updateClaim,
  processClaim,
} from "../services/api";

type Charge = {
  cpt: string;
  icd: string;
  units: number;
  amount: number;
};

export default function ClaimPanel({
  patientMrNo,
  encounterId,
  claimId,
  setClaimId,
  onTimelineRefresh,
  onStatusChange,
}: {
  patientMrNo: string;
  encounterId: number | null;
  claimId: number | null;
  setClaimId: (id: number | null) => void;
  onTimelineRefresh: () => void;
  onStatusChange?: (status: string) => void;
}) {
  const [charges, setCharges] = useState<Charge[]>([
    { cpt: "", icd: "", units: 1, amount: 0 },
  ]);

  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [claimNumber, setClaimNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const updateStatus = (s: string) => {
    setStatus(s);
    onStatusChange?.(s);
  };

  // -------------------------
  // Charges Handlers
  // -------------------------

  const addCharge = () => {
    setCharges([...charges, { cpt: "", icd: "", units: 1, amount: 0 }]);
  };

  const removeCharge = (index: number) => {
    setCharges(charges.filter((_, i) => i !== index));
  };

  const updateCharge = (index: number, field: keyof Charge, value: any) => {
    const updated = [...charges];
    updated[index][field] = value;

    // Auto price logic (demo)
   if (field === "cpt") {
  if (value === "99213") updated[index].amount = 150;
  if (value === "99214") updated[index].amount = 200;
  if (value === "99999") updated[index].amount = 150;
}

    setCharges(updated);
  };

  // -------------------------
  // Create Claim
  // -------------------------

  const handleCreateClaim = async () => {
    if (!encounterId) {
      setMessage("Create encounter first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await createClaim(encounterId, patientMrNo);

      setClaimId(res.id);
      setClaimNumber(res.claimNumber);
      updateStatus(res.status || "DRAFT");

      setMessage("Claim created. Now review charges.");

      onTimelineRefresh();
    } catch (e: any) {
      setMessage(e.message || "Failed to create claim");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------
  // Update Claim (Review)
  // -------------------------

 const handleUpdateClaim = async () => {
  if (!claimId) {
    setMessage("Create claim first.");
    return;
  }

  setLoading(true);
  setMessage("");

  try {
    await updateClaim(claimId, {
      patientMrNo,
      charges: charges.map((c) => ({
        cptCode: c.cpt,
        icd10Code: c.icd,
        units: c.units,
        amount: c.amount,
      })),
    });

    setMessage("Claim updated successfully.");
    onTimelineRefresh();
  } catch (e: any) {
    setMessage(e.message || "Failed to update claim");
  } finally {
    setLoading(false);
  }
};

  // -------------------------
  // Process Claim
  // -------------------------

  const handleProcessClaim = async () => {
    if (!claimId) {
      setMessage("Create claim first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await processClaim(claimId);

      updateStatus(res.status);
      setClaimNumber(res.claimNumber || claimNumber);
      setMessage(res.message || "Claim processed.");

      onTimelineRefresh();
    } catch (e: any) {
      setMessage(e.message || "Failed to process claim");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------
  // UI Helpers
  // -------------------------

  const getStatusColor = () => {
    switch (status) {
      case "REJECTED":
        return "bg-red-100 text-red-700";
      case "DENIED":
        return "bg-amber-100 text-amber-700";
      case "PAID":
        return "bg-emerald-100 text-emerald-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  // -------------------------
  // UI
  // -------------------------

  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl font-semibold">Claim Review & Processing</h2>
          <p className="text-sm text-gray-500 mt-1">
            Review charges, update claim, and process for real outcomes.
          </p>
        </div>

        {status && (
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor()}`}>
            {status}
          </span>
        )}
      </div>

      {/* Claim Info */}
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="p-3 bg-gray-50 rounded">
          <div className="text-xs text-gray-500">Claim ID</div>
          <div className="font-semibold">{claimId || "-"}</div>
        </div>

        <div className="p-3 bg-gray-50 rounded">
          <div className="text-xs text-gray-500">Claim Number</div>
          <div className="font-semibold">{claimNumber || "-"}</div>
        </div>
      </div>

      {/* Charges Table */}
      <div className="mt-6">
        <h3 className="font-semibold mb-3">Charges</h3>

        <div className="space-y-3">
          {charges.map((c, i) => (
            <div key={i} className="grid grid-cols-5 gap-3">
              <select
                value={c.cpt}
                onChange={(e) => updateCharge(i, "cpt", e.target.value)}
                className="border rounded p-2"
              >
                <option value="">CPT</option>
<option value="99213">99213 - Office Visit ($150)</option>
<option value="99214">99214 - Office Visit ($200)</option>
<option value="99999">99999 - Non-covered Service ($150)</option>
              </select>

              <input
                placeholder="ICD"
                value={c.icd}
                onChange={(e) => updateCharge(i, "icd", e.target.value)}
                className="border rounded p-2"
              />

              <input
                type="number"
                value={c.units}
                onChange={(e) => updateCharge(i, "units", Number(e.target.value))}
                className="border rounded p-2"
              />

              <input
                type="number"
                value={c.amount}
                onChange={(e) => updateCharge(i, "amount", Number(e.target.value))}
                className="border rounded p-2"
              />

              <button
                onClick={() => removeCharge(i)}
                className="text-red-500"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={addCharge}
          className="mt-3 text-blue-600 text-sm"
        >
          + Add Charge
        </button>
      </div>

      {/* Actions */}
      <div className="mt-6 space-y-3">
        <button
          onClick={handleCreateClaim}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded"
        >
          Create Claim
        </button>

        <button
          onClick={handleUpdateClaim}
          disabled={!claimId || loading}
          className="w-full bg-gray-800 text-white py-2 rounded"
        >
          Review / Update Claim
        </button>

        <button
          onClick={handleProcessClaim}
          disabled={!claimId || loading}
          className="w-full bg-green-600 text-white py-2 rounded"
        >
          Process Claim
        </button>
      </div>

      {/* Message */}
      {message && (
        <div className="mt-4 bg-gray-50 border p-3 rounded text-sm">
          {message}
        </div>
      )}
    </div>
  );
}