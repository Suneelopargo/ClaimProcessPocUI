import { useMemo, useState } from "react";
import type { Patient } from "../types/patient";
import AINextBestActionPanel from "../components/AINextBestActionPanel";
import EligibilityPanel from "../components/EligibilityPanel";
import EncounterForm from "../components/EncounterForm";
import ClaimPanel from "../components/ClaimPanel";
import PaymentPanel from "../components/PaymentPanel";
import TimelinePreview from "../components/TimelinePreview";
import IndianClaimIntakePage from "./IndianClaimIntakePage";

function TinyBadge({
  label,
  tone = "slate",
}: {
  label: string;
  tone?: "slate" | "blue" | "green" | "purple" | "amber" | "red";
}) {
  const styles = {
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    blue: "bg-blue-100 text-blue-700 border-blue-200",
    green: "bg-emerald-100 text-emerald-700 border-emerald-200",
    purple: "bg-violet-100 text-violet-700 border-violet-200",
    amber: "bg-amber-100 text-amber-700 border-amber-200",
    red: "bg-rose-100 text-rose-700 border-rose-200",
  };

  return (
    <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${styles[tone]}`}>
      {label}
    </span>
  );
}

function HeaderStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-white/10 px-3 py-2.5 backdrop-blur-sm">
      <div className="text-[10px] uppercase tracking-wide text-slate-200">
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold text-white">{value}</div>
    </div>
  );
}

export default function PatientDashboard({
  patient,
  onBack,
}: {
  patient: Patient;
  onBack: () => void;
}) {
  const [activeTab, setActiveTab] = useState("eligibility");
  const [encounterId, setEncounterId] = useState<number | null>(null);
  const [claimId, setClaimId] = useState<number | null>(null);
  const [timelineRefreshKey, setTimelineRefreshKey] = useState(0);
  const [claimStatus, setClaimStatus] = useState("");
  const [eligibilityChecked, setEligibilityChecked] = useState(false);
  const [eligibilityStatus, setEligibilityStatus] = useState("");
  const [patientDue, setPatientDue] = useState<number | null>(null);
  

  const getMrn = () => patient.mrNo || patient.id || "—";

  const triggerTimelineRefresh = () => {
    setTimelineRefreshKey((prev) => prev + 1);
  };

  const workflowBadges = useMemo(
    () => [
      { key: "eligibility", label: "Eligibility", done: eligibilityChecked },
      { key: "encounter", label: "Encounter", done: !!encounterId },
      { key: "claim", label: "Claim", done: !!claimId },
      {
        key: "payment",
        label: "Payment",
        done: patientDue === 0 && patientDue !== null,
      },
    ],
    [eligibilityChecked, encounterId, claimId, patientDue]
  );

  const claimTone =
    claimStatus === "PAID"
      ? "purple"
      : claimStatus === "SUBMITTED"
      ? "blue"
      : claimStatus === "ACCEPTED"
      ? "green"
      : claimStatus === "DENIED"
      ? "red"
      : claimStatus === "REJECTED"
      ? "amber"
      : "slate";

  return (
    <div className="min-h-screen bg-slate-100 p-3 md:p-4">
      <div className="mx-auto max-w-[1500px] space-y-4">
        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-900 px-4 py-4 text-white md:px-5">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onBack}
                className="text-sm text-slate-200 transition hover:text-white"
              >
                ← Back to Search
              </button>

              <div className="hidden flex-wrap gap-2 lg:flex">
                {workflowBadges.map((item) => (
                  <TinyBadge
                    key={item.key}
                    label={item.done ? `${item.label} Complete` : item.label}
                    tone={item.done ? "green" : "slate"}
                  />
                ))}
                {eligibilityStatus ? (
                  <TinyBadge
                    label={`Eligibility ${eligibilityStatus}`}
                    tone={eligibilityStatus === "ACTIVE" ? "green" : "red"}
                  />
                ) : null}
                {claimStatus ? (
                  <TinyBadge label={`Claim ${claimStatus}`} tone={claimTone as any} />
                ) : null}
              </div>
            </div>

            <div className="mt-3 grid gap-4 xl:grid-cols-[1.2fr_0.8fr] xl:items-center">
              <div>
                <h1 className="text-[2rem] font-bold tracking-tight">Billing Workbench</h1>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-200">
                  Compact billing workspace for eligibility, encounters, claim review,
                  processing, payments, and balance follow-up.
                </p>

                <div className="mt-3 flex flex-wrap gap-2 lg:hidden">
                  {workflowBadges.map((item) => (
                    <TinyBadge
                      key={item.key}
                      label={item.done ? `${item.label} Complete` : item.label}
                      tone={item.done ? "green" : "slate"}
                    />
                  ))}
                  {eligibilityStatus ? (
                    <TinyBadge
                      label={`Eligibility ${eligibilityStatus}`}
                      tone={eligibilityStatus === "ACTIVE" ? "green" : "red"}
                    />
                  ) : null}
                  {claimStatus ? (
                    <TinyBadge label={`Claim ${claimStatus}`} tone={claimTone as any} />
                  ) : null}
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-2">
                <HeaderStat label="Patient" value={patient.name} />
                <HeaderStat label="MRN" value={getMrn()} />
                <HeaderStat label="Claim Status" value={claimStatus || "—"} />
                <HeaderStat
                  label="Patient Due"
                  value={patientDue !== null ? `$${patientDue}` : "—"}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-white px-4 py-3 md:px-5">
            <div className="flex flex-wrap gap-2">
             {["eligibility", "indian-claim", "encounter", "claim", "payment"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    activeTab === tab
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {tab === "indian-claim"
  ? "Indian Claim"
  : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid items-start gap-4 xl:grid-cols-[1.55fr_0.75fr]">
          <div className="space-y-4">
            {activeTab === "eligibility" && (
              <EligibilityPanel
                patient={patient}
                onEligibilityChecked={(result) => {
                  setEligibilityChecked(result.checked);
                  setEligibilityStatus(result.status || "");
                }}
              />
            )}

   

            {activeTab === "encounter" && (
              <EncounterForm patient={patient} setEncounterId={setEncounterId} />
            )}

            {activeTab === "claim" && (
              <ClaimPanel
                patientMrNo={getMrn()}
                encounterId={encounterId}
                claimId={claimId}
                setClaimId={setClaimId}
                onTimelineRefresh={triggerTimelineRefresh}
                onStatusChange={setClaimStatus}
              />
            )}

            {activeTab === "indian-claim" && (
  <IndianClaimIntakePage />
)}

            {activeTab === "payment" && (
              <PaymentPanel
                claimId={claimId}
                claimStatus={claimStatus}
                onTimelineRefresh={triggerTimelineRefresh}
                onBalanceLoaded={(balance) => {
                  setPatientDue(balance.patientDue);
                }}
              />
            )}
          </div>

          <div className="space-y-4 xl:sticky xl:top-4 self-start">
            <AINextBestActionPanel
              eligibilityChecked={eligibilityChecked}
              eligibilityStatus={eligibilityStatus}
              encounterId={encounterId}
              claimId={claimId}
              claimStatus={claimStatus}
              patientDue={patientDue}
            />

            <TimelinePreview
              claimId={claimId}
              refreshKey={timelineRefreshKey}
              claimStatus={claimStatus}
            />
          </div>
        </div>
      </div>
    </div>
  );
}