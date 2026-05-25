import { useState } from "react";
import {
  extractIndiaFinalBill,
  extractMediAssistJpeg,
  sendCorrectionEmail,
  sendCorrectionWhatsApp,
} from "../services/api";

type ClaimStatus =
  | "DOCUMENT_VALIDATION"
  | "READY"
  | "BLOCKED"
  | "SUBMITTED"
  | "APPROVED";

type PayerCode = "TOKEN_INSURANCE" | "MEDIASSIST_TPA";

type ValidationEvidence = {
  validation: string;
  evidence: string;
  result: "PASS" | "FAIL" | "WARNING";
};

export type ClaimRecord = {
  id: string;
  patientName: string;
  mrn: string;
  payerCode: PayerCode;
  payerName: string;
  caseType: string;
  amount: number;
  readiness: number;
  status: ClaimStatus;
  missingDocs: string[];
  extractedEvidence: ValidationEvidence[];
  remarks: string[];
};

type Props = {
  claim: ClaimRecord;
  onBack: () => void;
  onClaimUpdate: (claim: ClaimRecord) => void;
  onSubmitToPortal: (claim: ClaimRecord) => Promise<void>;
};

type DocRow = {
  code: string;
  name: string;
  required: boolean;
  available: boolean;
  type: "PDF" | "JPEG";
};

const tokenDocs: DocRow[] = [
  { code: "FINAL_BILL", name: "Final Hospital Bill", required: true, available: true, type: "PDF" },
  { code: "DISCHARGE_SUMMARY", name: "Discharge Summary", required: true, available: true, type: "PDF" },
  { code: "PHARMACY_BILL", name: "Pharmacy Bill", required: true, available: true, type: "PDF" },
  { code: "PRESCRIPTION", name: "Doctor Prescription", required: true, available: true, type: "PDF" },
];

const mediAssistDocs: DocRow[] = [
  { code: "FINAL_BILL", name: "Final Hospital Bill", required: true, available: true, type: "JPEG" },
  { code: "DISCHARGE_SUMMARY", name: "Discharge Summary", required: true, available: true, type: "JPEG" },
  { code: "OT_NOTES", name: "Operation Theatre Notes", required: true, available: true, type: "JPEG" },
  { code: "IMPLANT_INVOICE", name: "Implant Sticker / Vendor Invoice", required: true, available: true, type: "JPEG" },
  { code: "CONSENT_FORM", name: "Patient Consent Form", required: true, available: false, type: "JPEG" },
  { code: "BILL_BREAKUP", name: "Detailed Bill Breakup", required: true, available: false, type: "JPEG" },
];

export default function ClaimValidationWorkbench({
  claim,
  onBack,
  onClaimUpdate,
  onSubmitToPortal,
}: Props) {
  const docs = claim.payerCode === "TOKEN_INSURANCE" ? tokenDocs : mediAssistDocs;

  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [scanResults, setScanResults] = useState<Record<string, Record<string, unknown>>>({});
  const [scanningDoc, setScanningDoc] = useState("");
  const [notificationSending, setNotificationSending] = useState(false);
  const [notificationSent, setNotificationSent] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const scannedCount = Object.keys(scanResults).length;
  const availableDocs = docs.filter((d) => d.available);
  const missingDocs = docs.filter((d) => !d.available);

  const scanDocument = async (doc: DocRow) => {
    const file = files[doc.code];

    if (!file) {
      alert(`Please select ${doc.name} first.`);
      return;
    }

    try {
      setScanningDoc(doc.code);

      const result =
        doc.type === "PDF"
          ? await extractIndiaFinalBill(file)
          : await extractMediAssistJpeg(file);

      const extractedData = result?.extractedData || {};
      setScanResults((prev) => ({
        ...prev,
        [doc.code]: extractedData,
      }));

      const evidence = buildEvidence(claim, doc, extractedData);

      const updatedEvidence = [
        ...claim.extractedEvidence.filter((e) => e.validation !== evidence.validation),
        evidence,
      ];

      let nextStatus: ClaimStatus = "DOCUMENT_VALIDATION";
      let nextReadiness = 0;

      if (claim.payerCode === "TOKEN_INSURANCE") {
        nextStatus = "READY";
        nextReadiness = 100;
      } else {
        nextStatus = "BLOCKED";
        nextReadiness = 68;
      }

      onClaimUpdate({
        ...claim,
        status: nextStatus,
        readiness: nextReadiness,
        extractedEvidence: updatedEvidence,
        remarks:
          claim.payerCode === "TOKEN_INSURANCE"
            ? ["PDF documents scanned using OpenAI Vision.", "Token Insurance checklist validation is ready for submission."]
            : [
                "JPEG documents scanned using OpenAI Vision.",
                "Notification pending for missing consent form and detailed bill breakup.",
                "Claim moved to correction workflow queue.",
              ],
      });
    } catch (e) {
      alert(e instanceof Error ? e.message : "Scan failed.");
    } finally {
      setScanningDoc("");
    }
  };

  const sendNotification = async () => {
    try {
      setNotificationSending(true);
      setNotificationError("");

      const payload = {
  claimId: claim.id,
  patientName: claim.patientName,
  payerName: claim.payerName,
  stakeholderName: "Anjali Rao",
  stakeholderRole: "Billing Officer",
  stakeholderEmail: "billing@demo-hospital.com",
  stakeholderMobile: "9876543210",
  actionItems: [
    "Upload Patient Consent Form",
    "Upload Detailed Bill Breakup",
    "Login to Claims Validation Workbench",
    'Click "Documents Correction Complete"',
  ],
};

await Promise.all([
  sendCorrectionEmail(payload),
  sendCorrectionWhatsApp(payload),
]);

      setNotificationSent(true);

      onClaimUpdate({
        ...claim,
        remarks: [
          "Correction email sent to billing and medical records stakeholders.",
          "Awaiting stakeholder action.",
        ],
      });
    } catch (e) {
      setNotificationError(e instanceof Error ? e.message : "Notification failed.");
    } finally {
      setNotificationSending(false);
    }
  };

  const markCorrectionComplete = () => {
    onClaimUpdate({
      ...claim,
      status: "READY",
      readiness: 100,
      missingDocs: [],
      extractedEvidence: claim.extractedEvidence.map((e) =>
        e.result === "FAIL"
          ? {
              ...e,
              result: "PASS",
              evidence: "Corrected document received and revalidated",
            }
          : e
      ),
      remarks: [
        "Stakeholder completed correction action.",
        "Missing documents received.",
        "Claim moved to READY_FOR_SUBMISSION queue.",
      ],
    });
  };

  const submit = async () => {
    try {
      setSubmitting(true);
      await onSubmitToPortal(claim);
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = claim.status === "READY" && claim.readiness === 100;

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="mx-auto max-w-[1500px] space-y-4">
        <div className="rounded-3xl bg-slate-950 p-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div>
              <button onClick={onBack} className="text-sm text-slate-300 hover:text-white">
                ← Back to Dashboard
              </button>
              <h1 className="mt-2 text-2xl font-bold">Claim Validation Workbench</h1>
              <p className="mt-1 text-sm text-slate-300">
                {claim.patientName} · {claim.payerName} · {claim.caseType}
              </p>
            </div>

            <div className="text-right">
              <div className="text-xs uppercase text-slate-300">Readiness</div>
              <div className="text-3xl font-bold">{claim.readiness}%</div>
              <div className="mt-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                {claim.status}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <div className="rounded-3xl border bg-white p-4 shadow-sm">
              <h2 className="font-semibold text-slate-900">Payer Document Checklist</h2>
              <p className="mt-1 text-sm text-slate-500">
                Required documents are driven by payer-specific checklist.
              </p>

              <div className="mt-4 overflow-hidden rounded-2xl border">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-3">Document</th>
                      <th className="px-3 py-3">Required</th>
                      <th className="px-3 py-3">Available</th>
                      <th className="px-3 py-3">Scan Status</th>
                      <th className="px-3 py-3">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs.map((doc) => (
                      <tr key={doc.code} className="border-t">
                        <td className="px-3 py-3 font-semibold text-slate-900">{doc.name}</td>
                        <td className="px-3 py-3">{doc.required ? "Yes" : "No"}</td>
                        <td className="px-3 py-3">
                          {doc.available ? (
                            <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">
                              Available
                            </span>
                          ) : (
                            <span className="rounded-full bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-700">
                              Missing
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          {scanResults[doc.code] ? "Scanned" : doc.available ? "Pending" : "Not available"}
                        </td>
                        <td className="px-3 py-3 text-slate-600">
                          {!doc.available
                            ? "Correction required"
                            : scanResults[doc.code]
                            ? "Data extracted"
                            : "Awaiting scan"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-3xl border bg-white p-4 shadow-sm">
              <h2 className="font-semibold text-slate-900">Document Scanning</h2>
              <p className="mt-1 text-sm text-slate-500">
                Scan each available document and verify extracted data below.
              </p>

              <div className="mt-4 space-y-3">
                {availableDocs.map((doc) => (
                  <div key={doc.code} className="rounded-2xl border bg-slate-50 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold text-slate-900">{doc.name}</div>
                        <div className="text-xs text-slate-500">{doc.type} document</div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="file"
                          accept={doc.type === "PDF" ? "application/pdf" : "image/jpeg,image/png"}
                          onChange={(e) =>
                            setFiles((prev) => ({
                              ...prev,
                              [doc.code]: e.target.files?.[0] || null,
                            }))
                          }
                          className="max-w-[260px] rounded-xl border bg-white p-2 text-xs"
                        />

                        <button
                          onClick={() => scanDocument(doc)}
                          disabled={scanningDoc === doc.code}
                          className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                        >
                          {scanningDoc === doc.code ? "Scanning..." : `Scan ${doc.name}`}
                        </button>
                      </div>
                    </div>

                    {scanResults[doc.code] && (
                      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                        <div className="font-semibold text-emerald-900">Extracted Data</div>
                        <div className="mt-2 grid gap-2 md:grid-cols-2">
                          {Object.entries(scanResults[doc.code]).map(([key, value]) => (
                            <div key={key} className="rounded-lg bg-white p-2">
                              <div className="text-[10px] uppercase text-slate-500">{key}</div>
                              <div className="text-sm font-semibold text-slate-900">
                                {String(value || "—")}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border bg-white p-4 shadow-sm">
              <h2 className="font-semibold text-slate-900">Validation Result</h2>

              {claim.extractedEvidence.length === 0 ? (
                <div className="mt-3 rounded-2xl border border-dashed bg-white p-4 text-sm text-slate-500">
                  No validation evidence yet. Scan documents to run validation.
                </div>
              ) : (
                <div className="mt-3 overflow-hidden rounded-2xl border">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-3 py-3">Validation</th>
                        <th className="px-3 py-3">Evidence</th>
                        <th className="px-3 py-3">Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {claim.extractedEvidence.map((item) => (
                        <tr key={item.validation} className="border-t">
                          <td className="px-3 py-3 font-medium text-slate-900">{item.validation}</td>
                          <td className="px-3 py-3 text-slate-600">{item.evidence}</td>
                          <td className="px-3 py-3">
                            <span
                              className={`rounded-full px-2 py-1 text-xs font-semibold ${
                                item.result === "PASS"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : item.result === "WARNING"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {item.result}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {claim.payerCode === "MEDIASSIST_TPA" && claim.status === "BLOCKED" && (
              <div className="rounded-3xl border bg-white p-4 shadow-sm">
                <h2 className="font-semibold text-slate-900">Stakeholders & Notification</h2>

                <div className="mt-3 space-y-2 text-sm">
                  <div className="rounded-xl bg-slate-50 p-3">
                    Billing Officer · Anjali Rao · billing@demo-hospital.com · 9876543210
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    Medical Records · Dr. Mehta Office · records@demo-hospital.com · 9876543211
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={sendNotification}
                    disabled={notificationSending}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                  >
                   {notificationSending ? "Sending..." : "Send Email + WhatsApp"}
                  </button>

                  <button
                    onClick={markCorrectionComplete}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Documents Correction Complete
                  </button>
                </div>

                {notificationSent && (
                  <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
                    ✓ Notification email + WhatsApp sent successfully.
                  </div>
                )}

                {notificationError && (
                  <div className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                    {notificationError}
                  </div>
                )}
              </div>
            )}

            <div className="rounded-3xl border bg-white p-4 shadow-sm">
              <h2 className="font-semibold text-slate-900">Portal Submission</h2>

              <button
                onClick={submit}
                disabled={!canSubmit || submitting}
                className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Submitting..." : `Submit to ${claim.payerName}`}
              </button>

              {!canSubmit && (
                <div className="mt-3 text-xs font-medium text-rose-700">
                  Submit is disabled until claim reaches READY status with 100% readiness.
                </div>
              )}
            </div>

            <div className="rounded-3xl border bg-white p-4 shadow-sm">
              <h2 className="font-semibold text-slate-900">Operational Remarks</h2>
              <div className="mt-3 space-y-2">
                {claim.remarks.map((remark) => (
                  <div key={remark} className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                    {remark}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function buildEvidence(
  claim: ClaimRecord,
  doc: DocRow,
  data: Record<string, unknown>,
): ValidationEvidence {
  const patientName = String(data.patientName ?? "");
  const surgeryDate = String(data.surgeryDate ?? "");
  const amount = String(data.totalBillAmount ?? data.vendorInvoiceAmount ?? "");
  const procedure = String(data.procedure ?? "");
  const hasPatient = !!patientName;
  const hasAmount = !!amount;

  if (claim.payerCode === "TOKEN_INSURANCE") {
    return {
      validation: `${doc.name} evidence extracted`,
      evidence: `${patientName || "Patient not found"} | ${amount || "Amount not found"} |`,
      result:
  hasPatient && hasAmount
    ? "PASS"
    : hasPatient
    ? "WARNING"
    : "FAIL",
    };
  }

  if (doc.code === "OT_NOTES") {
    return {
      validation: "Surgery date and procedure extracted",
      evidence: `${surgeryDate || "Surgery date not found"} | ${procedure || "Procedure not found"}`,
      result: surgeryDate && procedure ? "PASS" : "WARNING",
    };
  }

  if (doc.code === "IMPLANT_INVOICE") {
    return {
      validation: "Implant/vendor evidence extracted",
      evidence: `${String(data.implantStickerSerialNo ?? "Sticker not found")} | ${amount || "Amount not found"}`,
      result: String(data.implantStickerSerialNo ?? "") ? "PASS" : "WARNING",
    };
  }

  return {
    validation: `${doc.name} evidence extracted`,
    evidence: patientName || "Extracted metadata available",
    result: "PASS",
  };
}