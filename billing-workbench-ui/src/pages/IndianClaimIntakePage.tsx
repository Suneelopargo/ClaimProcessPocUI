import { useEffect, useState } from "react";
import {
  getIndiaClaimDemoPacket,
  validateIndiaClaimDemoPacket,
  extractIndiaFinalBill,
  submitIndiaClaimToTokenPortal,
} from "../services/api";

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 90
      ? "bg-emerald-100 text-emerald-700"
      : score >= 70
        ? "bg-amber-100 text-amber-700"
        : "bg-rose-100 text-rose-700";

  return (
    <div
      className={`inline-flex items-center rounded-full px-4 py-2 text-lg font-bold ${color}`}
    >
      Readiness Score: {score}%
    </div>
  );
}

export default function IndianClaimIntakePage() {
  const [packet, setPacket] = useState<any>(null);
  const [validation, setValidation] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractionResult, setExtractionResult] = useState<any>(null);
  const [extractionError, setExtractionError] = useState("");

  const [portalSubmitting, setPortalSubmitting] = useState(false);
  const [portalResult, setPortalResult] = useState<any>(null);
  const [portalError, setPortalError] = useState("");

  const hasExtracted = !!extractionResult?.extractedData;
  const hasSubmittedToPortal = !!portalResult?.result;

  const loadData = async () => {
    try {
      setLoading(true);
      const [packetData, validationData] = await Promise.all([
        getIndiaClaimDemoPacket(),
        validateIndiaClaimDemoPacket(),
      ]);
      setPacket(packetData);
      setValidation(validationData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleExtractFinalBill = async () => {
    if (!selectedFile) {
      setExtractionError("Please select Final Hospital Bill PDF first.");
      return;
    }

    try {
      setExtracting(true);
      setExtractionError("");
      setExtractionResult(null);
      setPortalResult(null);

      const result = await extractIndiaFinalBill(selectedFile);
      setExtractionResult(result);
    } catch (e: unknown) {
      if (e instanceof Error) {
        setExtractionError(e.message);
      } else {
        setExtractionError("Extraction failed.");
      }
    } finally {
      setExtracting(false);
    }
  };

  const handleSubmitToPortal = async () => {
    try {
      setPortalSubmitting(true);
      setPortalError("");
      setPortalResult(null);

      const result = await submitIndiaClaimToTokenPortal();
      setPortalResult(result);
    } catch (e: unknown) {
      if (e instanceof Error) {
        setPortalError(e.message);
      } else {
        setPortalError("Portal submission failed.");
      }
    } finally {
      setPortalSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-slate-100">
        <div className="text-sm text-slate-500">
          Loading Indian Claim Intake POC...
        </div>
      </div>
    );
  }

  if (!packet || !validation) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-slate-100">
        <div className="text-sm text-rose-500">
          Failed to load claim packet.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="mx-auto max-w-[1500px] space-y-4">
        <div className="rounded-[28px] bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-900 p-6 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-blue-200">
                Indian Healthcare Insurance POC
              </div>

              <div className="mt-2 flex items-center gap-3">
                <h1 className="text-3xl font-bold">
                  Claim Readiness Workbench
                </h1>
                <span className="rounded-full border border-emerald-300 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                  Vision AI + Portal Automation
                </span>
              </div>

              <p className="mt-2 text-sm text-slate-200">
                Scan synthetic hospital PDFs, extract claim data, validate
                readiness, and submit to token insurer portal.
              </p>
            </div>

            <button
              onClick={loadData}
              className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="rounded-3xl border bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Real AI Document Scan
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Upload synthetic Final Hospital Bill PDF and extract claim
                fields using OpenAI Vision via Python AI service.
              </p>
            </div>

            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
              Hybrid Extraction
            </span>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_auto]">
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="rounded-xl border bg-slate-50 p-3 text-sm"
            />

            <button
              onClick={handleExtractFinalBill}
              disabled={extracting}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {extracting ? "Scanning with AI..." : "Scan & Extract"}
            </button>
          </div>

          {selectedFile && (
            <div className="mt-3 text-xs text-slate-500">
              Selected file: {selectedFile.name}
            </div>
          )}

          {extractionError && (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {extractionError}
            </div>
          )}

          {hasExtracted && (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-emerald-900">
                    AI Extraction Completed
                  </h3>
                  <p className="mt-1 text-sm text-emerald-700">
                    Structured fields extracted from uploaded PDF.
                  </p>
                </div>

                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700">
                  {extractionResult.source}
                </span>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {Object.entries(extractionResult.extractedData).map(
                  ([key, value]) => (
                    <div key={key} className="rounded-xl bg-white p-3">
                      <div className="text-xs uppercase text-slate-500">
                        {key}
                      </div>
                      <div className="mt-1 font-semibold text-slate-900">
                        {String(value || "—")}
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>
          )}
        </div>

        {!hasExtracted && (
          <div className="rounded-3xl border border-dashed bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">
              No claim data extracted yet
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Upload the synthetic Final Hospital Bill PDF and click Scan &
              Extract. Claim summary, validation, and portal submission will
              appear only after AI extraction.
            </p>
          </div>
        )}

        {hasExtracted && (
          <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-4">
              <div className="rounded-3xl border bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">
                      Claim Packet Summary
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Claim packet prepared after AI extraction and configured
                      demo mappings.
                    </p>
                  </div>

                  <ScoreBadge score={validation.readinessScore} />
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <Summary label="Claim ID" value={packet.claimId} />
                  <Summary label="Patient" value={packet.patientName} />
                  <Summary label="MRN" value={packet.mrn} />
                  <Summary label="Insurer" value={packet.insurer} />
                  <Summary label="Policy Number" value={packet.policyNumber} />
                  <Summary label="Hospital" value={packet.hospitalName} />
                  <Summary label="Admission" value={packet.admissionDate} />
                  <Summary label="Discharge" value={packet.dischargeDate} />

                  <div className="rounded-2xl bg-slate-50 p-4 md:col-span-2">
                    <div className="text-xs uppercase text-slate-500">
                      Diagnosis & Procedure
                    </div>
                    <div className="mt-1 font-semibold text-slate-900">
                      {packet.diagnosis}
                    </div>
                    <div className="mt-1 text-sm text-slate-600">
                      {packet.procedureName}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-indigo-50 p-4 md:col-span-2">
                    <div className="text-xs uppercase text-indigo-700">
                      Claim Amount
                    </div>
                    <div className="mt-2 text-3xl font-bold text-indigo-900">
                      ₹ {packet.claimAmount.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {hasSubmittedToPortal && (
                <div className="rounded-3xl border bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900">
                        Uploaded Claim Documents
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Documents uploaded to Token Insurance Portal by
                        Playwright automation.
                      </p>
                    </div>

                    <div className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                      {packet.documents.length} Documents
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 md:grid-cols-2">
                    {packet.documents.map((doc: string) => (
                      <div
                        key={doc}
                        className="flex items-center gap-3 rounded-2xl border bg-slate-50 p-4"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-lg">
                          📄
                        </div>
                        <div>
                          <div className="font-medium text-slate-900">
                            {doc}
                          </div>
                          <div className="text-xs text-emerald-600">
                            Uploaded to portal
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-3xl border bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">
                      AI Validation Engine
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Rule-based claim readiness and rejection risk analysis.
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      validation.status === "READY_TO_SUBMIT"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {validation.status}
                  </span>
                </div>

                <div className="mt-5">
                  <div className="mb-2 text-sm font-semibold text-emerald-700">
                    Passed Validation Rules
                  </div>
                  <div className="space-y-2">
                    {validation.passedRules.map((rule: string) => (
                      <div
                        key={rule}
                        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
                      >
                        ✓ {rule}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-2 text-sm font-semibold text-rose-700">
                    Failed Validation Rules
                  </div>
                  <div className="space-y-2">
                    {validation.failedRules.length === 0 ? (
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                        No validation failures detected.
                      </div>
                    ) : (
                      validation.failedRules.map((rule: string) => (
                        <div
                          key={rule}
                          className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
                        >
                          ✕ {rule}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-2 text-sm font-semibold text-indigo-700">
                    Recommended Actions
                  </div>
                  <div className="space-y-2">
                    {validation.recommendedActions.length === 0 ? (
                      <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-800">
                        Claim packet is ready for insurer portal submission.
                      </div>
                    ) : (
                      validation.recommendedActions.map((action: string) => (
                        <div
                          key={action}
                          className="rounded-2xl border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-800"
                        >
                          → {action}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border bg-white p-5 shadow-sm">
                <h2 className="text-xl font-semibold text-slate-900">
                  Token Insurance Portal Submission
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Playwright logs in, fills claim fields, uploads claim form and
                  documents, submits claim, and reads portal status.
                </p>

                <button
                  onClick={handleSubmitToPortal}
                  disabled={portalSubmitting}
                  className="mt-4 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {portalSubmitting
                    ? "Submitting to Portal..."
                    : "Submit to Token Insurance Portal"}
                </button>

                {portalError && (
                  <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                    {portalError}
                  </div>
                )}

                {hasSubmittedToPortal && (
                  <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <h3 className="font-semibold text-emerald-900">
                      Portal Submission Completed
                    </h3>

                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      <Summary
                        label="Portal Claim Ref"
                        value={portalResult.result.portalClaimRef}
                      />
                      <Summary
                        label="Portal Status"
                        value={portalResult.result.portalStatus}
                      />
                      <div className="rounded-xl bg-white p-3 md:col-span-2">
                        <div className="text-xs uppercase text-slate-500">
                          Reason
                        </div>
                        <div className="mt-1 font-semibold">
                          {portalResult.result.portalReason}
                        </div>
                      </div>
                      <Summary
                        label="Submitted Documents"
                        value={portalResult.result.submittedDocuments}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-3xl border bg-white p-5 shadow-sm">
                <h3 className="font-semibold text-slate-900">
                  AI Claim Orchestration Pipeline
                </h3>

                <div className="mt-4 space-y-3 text-sm">
                  {[
                    "Document Intake Agent",
                    "OCR & Extraction Agent",
                    "Validation & Rule Engine",
                    "Claim Readiness Scoring",
                    "Exception Management Queue",
                    "Portal Submission Agent",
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
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Summary({ label, value }: { label: string; value: any }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <div className="text-xs uppercase text-slate-500">{label}</div>
      <div className="mt-1 font-semibold text-slate-900">
        {String(value ?? "—")}
      </div>
    </div>
  );
}
