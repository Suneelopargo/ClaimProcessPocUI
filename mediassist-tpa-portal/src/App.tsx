import { useState } from "react";
import "./App.css";

type Page =
  | "dashboard"
  | "upload-cashless-claim"
  | "document-checklist"
  | "verification-status"
  | "query-response"
  | "reports"
  | "admin";

type ClaimStatus =
  | "NOT_SUBMITTED"
  | "CLAIM_RECEIVED"
  | "DOCUMENT_CHECK_IN_PROGRESS"
  | "DOCUMENTS_VERIFIED"
  | "QUERY_RAISED"
  | "APPROVED";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [page, setPage] = useState<Page>("dashboard");

  const [username, setUsername] = useState("mediassist_user");
  const [password, setPassword] = useState("demo123");

  const [claimId, setClaimId] = useState("");
  const [patientName, setPatientName] = useState("");
  const [policyNumber, setPolicyNumber] = useState("");
  const [claimAmount, setClaimAmount] = useState("");
  const [portalRef, setPortalRef] = useState("");
  const [status, setStatus] = useState<ClaimStatus>("NOT_SUBMITTED");
  const [reason, setReason] = useState("Awaiting cashless claim upload.");

  const [claimFormFileName, setClaimFormFileName] = useState("");
  const [supportingFileNames, setSupportingFileNames] = useState<string[]>([]);

  const login = () => {
    if (username === "mediassist_user" && password === "demo123") {
      setLoggedIn(true);
      setPage("dashboard");
    } else {
      alert("Invalid MediAssist credentials");
    }
  };

  const submitClaim = () => {
    const ref = "MATPA-CLM-" + Date.now().toString().slice(-6);
    setPortalRef(ref);
    setStatus("CLAIM_RECEIVED");
    setReason("Cashless claim and supporting documents received.");
    setPage("verification-status");

    setTimeout(() => {
      setStatus("DOCUMENT_CHECK_IN_PROGRESS");
      setReason("TPA checklist validation is in progress.");
    }, 2000);

    setTimeout(() => {
      setStatus("DOCUMENTS_VERIFIED");
      setReason("OT notes, implant invoice, discharge summary, and final bill verified.");
    }, 4500);

    setTimeout(() => {
      setStatus("APPROVED");
      setReason("Claim approved for cashless settlement.");
    }, 7500);
  };

  if (!loggedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-cyan-50 via-white to-blue-100 p-6">
        <div className="w-full max-w-md rounded-[32px] border bg-white p-7 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-700 text-2xl font-black text-white">
              M+
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">MediAssist TPA</h1>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
                CareBridge Portal
              </p>
            </div>
          </div>

          <p className="mt-5 text-sm text-slate-500">
            Partner TPA portal simulator for cashless claim submission and document verification.
          </p>

          <div className="mt-6 space-y-3">
            <input
              data-testid="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border p-3"
              placeholder="Username"
            />

            <input
              data-testid="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border p-3"
              placeholder="Password"
              type="password"
            />

            <button
              data-testid="login-button"
              onClick={login}
              className="w-full rounded-xl bg-blue-700 py-3 font-semibold text-white hover:bg-blue-800"
            >
              Login
            </button>
          </div>

          <div className="mt-4 rounded-xl bg-cyan-50 p-3 text-sm text-slate-600">
            Demo credentials: <b>mediassist_user</b> / <b>demo123</b>
          </div>
        </div>
      </div>
    );
  }

  const menuItem = (label: string, target: Page, testId: string) => (
    <button
      data-testid={testId}
      onClick={() => setPage(target)}
      className={`w-full rounded-xl px-4 py-2 text-left text-sm font-semibold ${
        page === target
          ? "bg-blue-700 text-white"
          : "text-slate-700 hover:bg-cyan-50"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="border-b bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-700 text-xl font-black text-white">
              M+
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">MediAssist TPA</h1>
              <p className="text-xs text-slate-500">
                CareBridge Portal · External TPA simulator on port 3002
              </p>
            </div>
          </div>

          <button
            onClick={() => setLoggedIn(false)}
            className="rounded-xl border px-4 py-2 text-sm font-semibold"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="grid min-h-[calc(100vh-81px)] grid-cols-[280px_1fr]">
        <aside className="border-r bg-white p-4">
          <div className="space-y-2">
            {menuItem("Dashboard", "dashboard", "dashboard-menu")}

            <div className="pt-3 text-xs font-bold uppercase text-slate-400">
              Pre-Auth / Claims
            </div>
            {menuItem("Upload Cashless Claim", "upload-cashless-claim", "upload-claim-menu")}
            {menuItem("Document Checklist", "document-checklist", "document-checklist-menu")}
            {menuItem("Verification Status", "verification-status", "verification-status-menu")}
            {menuItem("Query Response", "query-response", "query-response-menu")}

            <div className="pt-3 text-xs font-bold uppercase text-slate-400">
              Operations
            </div>
            {menuItem("Reports", "reports", "reports-menu")}
            {menuItem("Admin", "admin", "admin-menu")}
          </div>
        </aside>

        <main className="p-6">
          {page === "dashboard" && (
            <div className="space-y-4">
              <div className="rounded-[30px] bg-gradient-to-r from-blue-950 to-cyan-800 p-6 text-white">
                <h2 className="text-3xl font-bold">TPA Operations Dashboard</h2>
                <p className="mt-2 text-sm text-cyan-100">
                  Cashless claim intake, document checklist validation, query tracking, and settlement status.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-4">
                <Card label="Claims Received" value={portalRef ? "1" : "0"} />
                <Card label="Docs Verified" value={status === "DOCUMENTS_VERIFIED" || status === "APPROVED" ? "1" : "0"} />
                <Card label="Queries" value={status === "QUERY_RAISED" ? "1" : "0"} />
                <Card label="Approved" value={status === "APPROVED" ? "1" : "0"} />
              </div>
            </div>
          )}

          {page === "upload-cashless-claim" && (
            <div className="rounded-3xl bg-white p-6 shadow">
              <h2 className="text-2xl font-bold text-slate-900">Upload Cashless Claim</h2>
              <p className="mt-1 text-sm text-slate-500">
                Upload claim form and surgical supporting documents for checklist validation.
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <Field testId="claim-id" label="Hospital Claim ID" value={claimId} onChange={setClaimId} />
                <Field testId="patient-name" label="Patient Name" value={patientName} onChange={setPatientName} />
                <Field testId="policy-number" label="Policy Number" value={policyNumber} onChange={setPolicyNumber} />
                <Field testId="claim-amount" label="Claim Amount" value={claimAmount} onChange={setClaimAmount} />

                <div>
                  <label className="text-sm font-semibold text-slate-600">Claim Form</label>
                  <input
                    data-testid="claim-form-file"
                    type="file"
                    className="mt-1 w-full rounded-xl border p-3"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      setClaimFormFileName(file ? file.name : "");
                    }}
                  />
                  {claimFormFileName && (
                    <div data-testid="claim-form-file-name" className="mt-2 text-xs text-emerald-700">
                      Uploaded: {claimFormFileName}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-600">Supporting Surgical Documents</label>
                  <input
                    data-testid="supporting-docs-file"
                    type="file"
                    multiple
                    className="mt-1 w-full rounded-xl border p-3"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []).map((f) => f.name);
                      setSupportingFileNames(files);
                    }}
                  />
                  {supportingFileNames.length > 0 && (
                    <div data-testid="supporting-docs-file-names" className="mt-2 space-y-1 text-xs text-emerald-700">
                      {supportingFileNames.map((name) => (
                        <div key={name}>Uploaded: {name}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                data-testid="submit-claim-button"
                onClick={submitClaim}
                className="mt-6 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
              >
                Submit Cashless Claim
              </button>
            </div>
          )}

          {page === "document-checklist" && (
            <div className="rounded-3xl bg-white p-6 shadow">
              <h2 className="text-2xl font-bold text-slate-900">Document Checklist</h2>
              <p className="mt-1 text-sm text-slate-500">
                MediAssist surgical claim checklist.
              </p>

              <div className="mt-5 space-y-3">
                {[
                  "Discharge Summary",
                  "Final Hospital Bill",
                  "Detailed Bill Breakup",
                  "Operation Theatre Notes",
                  "Implant Sticker",
                  "Vendor Invoice",
                  "Patient Consent Form",
                ].map((item) => (
                  <div key={item} className="rounded-2xl border bg-cyan-50 p-4 text-sm font-semibold text-slate-800">
                    ✓ {item}
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === "verification-status" && (
            <div className="rounded-3xl bg-white p-6 shadow">
              <h2 className="text-2xl font-bold text-slate-900">Verification Status</h2>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <StatusBox label="TPA Claim Ref" value={portalRef || "—"} />
                <StatusBox label="Portal Status" value={status} testId="portal-status" />
                <StatusBox label="Claim ID" value={claimId || "—"} />
                <StatusBox label="Reason / Remarks" value={reason} />
              </div>

              <div
                data-testid="portal-reason"
                className="mt-6 rounded-2xl border bg-slate-50 p-4 text-sm text-slate-700"
              >
                {reason}
              </div>
            </div>
          )}

          {["query-response", "reports", "admin"].includes(page) && (
            <div className="rounded-3xl bg-white p-6 shadow">
              <h2 className="text-2xl font-bold capitalize text-slate-900">
                {page.replace("-", " ")}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Placeholder menu for realistic MediAssist portal navigation.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow">
      <div className="text-xs uppercase text-slate-500">{label}</div>
      <div className="mt-2 text-3xl font-bold text-slate-900">{value}</div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  testId,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  testId: string;
}) {
  return (
    <div>
      <label className="text-sm font-semibold text-slate-600">{label}</label>
      <input
        data-testid={testId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border p-3"
      />
    </div>
  );
}

function StatusBox({
  label,
  value,
  testId,
}: {
  label: string;
  value: string;
  testId?: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <div className="text-xs uppercase text-slate-500">{label}</div>
      <div data-testid={testId} className="mt-1 font-bold text-slate-900">
        {value}
      </div>
    </div>
  );
}