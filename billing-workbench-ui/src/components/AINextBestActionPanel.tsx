type NextActionStatus = "READY" | "ATTENTION" | "BLOCKED" | "COMPLETE";

type Props = {
  eligibilityChecked: boolean;
  eligibilityStatus?: string;
  encounterId?: number | null;
  claimId?: number | null;
  claimStatus?: string;
  patientDue?: number | null;
};

function getStatusStyles(status: NextActionStatus) {
  switch (status) {
    case "READY":
      return "bg-blue-50 border-blue-200 text-blue-900";
    case "ATTENTION":
      return "bg-amber-50 border-amber-200 text-amber-900";
    case "BLOCKED":
      return "bg-rose-50 border-rose-200 text-rose-900";
    case "COMPLETE":
      return "bg-emerald-50 border-emerald-200 text-emerald-900";
  }
}

function getBadgeStyles(status: NextActionStatus) {
  switch (status) {
    case "READY":
      return "bg-blue-100 text-blue-700";
    case "ATTENTION":
      return "bg-amber-100 text-amber-700";
    case "BLOCKED":
      return "bg-rose-100 text-rose-700";
    case "COMPLETE":
      return "bg-emerald-100 text-emerald-700";
  }
}

function getRecommendation(input: Props) {
  const {
    eligibilityChecked,
    eligibilityStatus,
    encounterId,
    claimId,
    claimStatus,
    patientDue,
  } = input;

  if (!eligibilityChecked) {
    return {
      status: "READY" as NextActionStatus,
      title: "Check eligibility",
      reason: "No eligibility response has been captured for this patient yet.",
      suggestedAction: "Run eligibility verification before creating an encounter or claim.",
      confidence: 0.98,
    };
  }

  if (eligibilityStatus && eligibilityStatus !== "ACTIVE") {
    return {
      status: "ATTENTION" as NextActionStatus,
      title: "Review inactive eligibility",
      reason: `Coverage is currently "${eligibilityStatus}" and may block claim approval.`,
      suggestedAction: "Use this as a denial scenario or switch coverage back to ACTIVE.",
      confidence: 0.91,
    };
  }

  if (!encounterId) {
    return {
      status: "READY" as NextActionStatus,
      title: "Create encounter",
      reason: "Eligibility is available, but no encounter has been created.",
      suggestedAction: "Capture visit details and add billable charges.",
      confidence: 0.97,
    };
  }

  if (!claimId) {
    return {
      status: "READY" as NextActionStatus,
      title: "Create claim",
      reason: "An encounter exists, but no claim draft has been generated.",
      suggestedAction: "Create a draft claim to start review and processing.",
      confidence: 0.96,
    };
  }

  if (claimStatus === "DRAFT") {
    return {
      status: "READY" as NextActionStatus,
      title: "Review and process claim",
      reason: "The claim exists but has not been processed.",
      suggestedAction: "Validate charges, update claim if needed, then process it.",
      confidence: 0.96,
    };
  }

  if (claimStatus === "REJECTED") {
    return {
      status: "ATTENTION" as NextActionStatus,
      title: "Correct and reprocess claim",
      reason: "The claim was rejected due to validation or front-end processing issues.",
      suggestedAction: "Fix charge or subscriber details and process again.",
      confidence: 0.95,
    };
  }

  if (claimStatus === "DENIED") {
    return {
      status: "BLOCKED" as NextActionStatus,
      title: "Review denial and collect responsibility",
      reason: "Insurance payment is not expected for this claim outcome.",
      suggestedAction: "Decide whether to appeal or collect patient balance.",
      confidence: 0.94,
    };
  }

  if (claimStatus === "PAID" && typeof patientDue === "number" && patientDue > 0) {
    return {
      status: "READY" as NextActionStatus,
      title: "Collect patient balance",
      reason: "Insurance processing is complete, but patient responsibility remains.",
      suggestedAction: "Post patient payment for the outstanding due amount.",
      confidence: 0.96,
    };
  }

  if (typeof patientDue === "number" && patientDue === 0) {
    return {
      status: "COMPLETE" as NextActionStatus,
      title: "Workflow complete",
      reason: "The current claim balance is fully settled.",
      suggestedAction: "No additional billing action is required.",
      confidence: 0.99,
    };
  }

  return {
    status: "READY" as NextActionStatus,
    title: "Review current state",
    reason: "The workflow is active, but the next step is not yet finalized.",
    suggestedAction: "Check claim status, timeline, and balance before continuing.",
    confidence: 0.75,
  };
}

export default function AINextBestActionPanel(props: Props) {
  const recommendation = getRecommendation(props);

  return (
    <div className={`rounded-3xl border p-4 shadow-sm ${getStatusStyles(recommendation.status)}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">AI Next Best Action</h3>
          <p className="mt-1 text-xs opacity-80">Guidance based on current billing state.</p>
        </div>

        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${getBadgeStyles(recommendation.status)}`}>
          {recommendation.status}
        </span>
      </div>

      <div className="mt-3 rounded-2xl bg-white/60 p-3">
        <div className="text-[10px] uppercase tracking-wide opacity-70">Recommendation</div>
        <div className="mt-1.5 text-xl font-bold">{recommendation.title}</div>
      </div>

      <div className="mt-3 grid gap-3">
        <div className="rounded-2xl bg-white/50 p-3">
          <div className="text-[10px] uppercase tracking-wide opacity-70">Why this matters</div>
          <div className="mt-1.5 text-sm leading-5">{recommendation.reason}</div>
        </div>

        <div className="rounded-2xl bg-white/50 p-3">
          <div className="text-[10px] uppercase tracking-wide opacity-70">Suggested action</div>
          <div className="mt-1.5 text-sm leading-5">{recommendation.suggestedAction}</div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="opacity-70">Confidence</span>
        <span className="font-semibold">{Math.round(recommendation.confidence * 100)}%</span>
      </div>
    </div>
  );
}