import { useEffect, useMemo, useState } from "react";
import { getClaimBalance, postClaimPayment } from "../services/api";

type Balance = {
  claimId: number;
  totalCharge: number;
  insurancePaid: number;
  adjustments: number;
  patientPaid: number;
  patientDue: number;
};

function CompactStat({
  label,
  value,
  tone = "slate",
}: {
  label: string;
  value: string;
  tone?: "slate" | "amber" | "emerald" | "red";
}) {
  const styles = {
    slate: "bg-slate-50 border-slate-200",
    amber: "bg-amber-50 border-amber-200",
    emerald: "bg-emerald-50 border-emerald-200",
    red: "bg-rose-50 border-rose-200",
  };

  return (
    <div className={`rounded-2xl border p-3 ${styles[tone]}`}>
      <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-bold text-slate-900">{value}</div>
    </div>
  );
}

function StatusBanner({
  title,
  description,
  tone,
}: {
  title: string;
  description: string;
  tone: "amber" | "red" | "emerald";
}) {
  const styles = {
    amber: "border-amber-200 bg-amber-50 text-amber-800",
    red: "border-rose-200 bg-rose-50 text-rose-800",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-800",
  };

  return (
    <div className={`rounded-2xl border px-4 py-3 ${styles[tone]}`}>
      <div className="font-semibold">{title}</div>
      <div className="mt-1 text-sm">{description}</div>
    </div>
  );
}

export default function PaymentPanel({
  claimId,
  claimStatus,
  onTimelineRefresh,
  onBalanceLoaded,
}: {
  claimId: number | null;
  claimStatus: string;
  onTimelineRefresh?: () => void;
  onBalanceLoaded?: (balance: {
    patientDue: number;
    insurancePaid: number;
    patientPaid: number;
    totalCharge: number;
    adjustments: number;
  }) => void;
}) {
  const [balance, setBalance] = useState<Balance | null>(null);
  const [insuranceAmount, setInsuranceAmount] = useState("100");
  const [patientAmount, setPatientAmount] = useState("30");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const isRejected = claimStatus === "REJECTED";
  const isDenied = claimStatus === "DENIED";

  const effectiveBalance = useMemo(() => {
    if (!balance) return null;

    if (isRejected) {
      return {
        ...balance,
        insurancePaid: 0,
        patientPaid: 0,
        patientDue: balance.totalCharge - balance.adjustments,
      };
    }

    if (isDenied) {
      return {
        ...balance,
        insurancePaid: 0,
        patientDue:
          balance.totalCharge - balance.adjustments - balance.patientPaid,
      };
    }

    return balance;
  }, [balance, isRejected, isDenied]);

  const isSettled = !!effectiveBalance && effectiveBalance.patientDue === 0;

  const canPostInsurancePayment =
    !!claimId && !loading && !isRejected && !isDenied && !isSettled;

  const canPostPatientPayment =
    !!claimId && !loading && !isRejected && !isSettled;

  const loadBalance = async () => {
    if (!claimId) {
      setBalance(null);
      setMessage("Please create and process a claim first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const data = await getClaimBalance(claimId);
      setBalance(data);

      onBalanceLoaded?.({
        patientDue: data.patientDue,
        insurancePaid: data.insurancePaid,
        patientPaid: data.patientPaid,
        totalCharge: data.totalCharge,
        adjustments: data.adjustments,
      });

      if (!isRejected) {
        setPatientAmount(String(data.patientDue ?? 0));
      }

      if ((data.insurancePaid ?? 0) === 0) {
        const suggestedInsurance = Math.max(
          (data.totalCharge ?? 0) -
            (data.adjustments ?? 0) -
            (data.patientDue ?? 0),
          0
        );
        if (suggestedInsurance > 0) {
          setInsuranceAmount(String(suggestedInsurance));
        }
      }
    } catch (error: any) {
      setMessage(error?.message || "Failed to fetch balance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (claimId) {
      loadBalance();
    } else {
      setBalance(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claimId]);

  const handlePostInsurancePayment = async () => {
    if (!claimId) {
      setMessage("Please create a claim first.");
      return;
    }
    if (isRejected) {
      setMessage("Rejected claims must be corrected and resubmitted before payment.");
      return;
    }
    if (isDenied) {
      setMessage("Insurance payment is not allowed for denied claims.");
      return;
    }
    if (isSettled) {
      setMessage("This balance is already settled.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await postClaimPayment({
        claimId,
        paymentType: "INSURANCE",
        amount: Number(insuranceAmount),
      });
      setMessage("Insurance payment posted successfully.");
      await loadBalance();
      onTimelineRefresh?.();
    } catch (error: any) {
      setMessage(error?.message || "Failed to post insurance payment.");
    } finally {
      setLoading(false);
    }
  };

  const handlePostPatientPayment = async () => {
    if (!claimId) {
      setMessage("Please create a claim first.");
      return;
    }
    if (isRejected) {
      setMessage("Rejected claims must be corrected and resubmitted before payment.");
      return;
    }
    if (isSettled) {
      setMessage("This balance is already settled.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await postClaimPayment({
        claimId,
        paymentType: "PATIENT",
        amount: Number(patientAmount),
      });
      setMessage("Patient payment posted successfully.");
      await loadBalance();
      onTimelineRefresh?.();
    } catch (error: any) {
      setMessage(error?.message || "Failed to post patient payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Payment & Balance</h2>
          <p className="mt-1 text-sm text-slate-500">
            Review claim balance and post payments.
          </p>
        </div>

        <button
          type="button"
          onClick={loadBalance}
          disabled={!claimId || loading}
          className="rounded-xl border px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Refresh Balance
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {!claimId && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            No claim yet. Create and process a claim first.
          </div>
        )}

        {isRejected && claimId && (
          <StatusBanner
            tone="amber"
            title="Claim Rejected"
            description="Correct and resubmit the claim before posting any payments."
          />
        )}

        {isDenied && claimId && (
          <StatusBanner
            tone="red"
            title="Claim Denied"
            description="Insurance payment is not expected. Patient balance may still be collected."
          />
        )}

        {!isRejected && isSettled && effectiveBalance ? (
          <StatusBanner
            tone="emerald"
            title="Balance Settled"
            description="All outstanding patient responsibility has been cleared."
          />
        ) : null}
      </div>

      {effectiveBalance && (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <CompactStat label="Total Charge" value={`$${effectiveBalance.totalCharge}`} />
            <CompactStat label="Insurance Paid" value={`$${effectiveBalance.insurancePaid}`} />
            <CompactStat label="Adjustments" value={`$${effectiveBalance.adjustments}`} />
            <CompactStat label="Patient Paid" value={`$${effectiveBalance.patientPaid}`} />
          </div>

          <div className="mt-3">
            <CompactStat
              label={isRejected ? "Patient Due (On Hold)" : "Patient Due"}
              value={isRejected ? "On Hold" : `$${effectiveBalance.patientDue}`}
              tone={isRejected ? "slate" : isDenied ? "red" : isSettled ? "emerald" : "amber"}
            />
          </div>
        </>
      )}

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border p-4">
          <h3 className="text-base font-semibold text-slate-900">Insurance Payment</h3>
          <div className="mt-3">
            <label className="block text-sm text-slate-600">Amount</label>
            <input
              type="number"
              value={insuranceAmount}
              onChange={(e) => setInsuranceAmount(e.target.value)}
              className="mt-1 w-full rounded-lg border p-2"
              disabled={!canPostInsurancePayment}
            />
          </div>
          <button
            type="button"
            onClick={handlePostInsurancePayment}
            disabled={!canPostInsurancePayment}
            className="mt-3 w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Post Insurance Payment
          </button>
        </div>

        <div className="rounded-2xl border p-4">
          <h3 className="text-base font-semibold text-slate-900">Patient Payment</h3>
          <div className="mt-3">
            <label className="block text-sm text-slate-600">Amount</label>
            <input
              type="number"
              value={patientAmount}
              onChange={(e) => setPatientAmount(e.target.value)}
              className="mt-1 w-full rounded-lg border p-2"
              disabled={!canPostPatientPayment}
            />
          </div>
          <button
            type="button"
            onClick={handlePostPatientPayment}
            disabled={!canPostPatientPayment}
            className="mt-3 w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Post Patient Payment
          </button>
        </div>
      </div>

      {message && (
        <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
          {message}
        </div>
      )}
    </div>
  );
}