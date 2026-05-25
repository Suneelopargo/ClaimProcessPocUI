import { useState } from "react";
import "./App.css";

type Page =
  | "dashboard"
  | "upload-claim"
  | "verification-status"
  | "claim-query"
  | "payments"
  | "reports"
  | "admin";

type ClaimStatus =
  | "NOT_SUBMITTED"
  | "CLAIM_UPLOADED"
  | "DOCUMENTS_VERIFIED"
  | "UNDER_PROCESSING"
  | "APPROVED"
  | "QUERY_RAISED";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [page, setPage] = useState<Page>("dashboard");
  const [username, setUsername] = useState("hospital_admin");
  const [password, setPassword] = useState("demo123");

 const [claimId, setClaimId] = useState("");
const [patientName, setPatientName] = useState("");
const [policyNumber, setPolicyNumber] = useState("");
const [claimAmount, setClaimAmount] = useState("");

  const [portalRef, setPortalRef] = useState("");
  const [status, setStatus] = useState<ClaimStatus>("NOT_SUBMITTED");
  const [reason, setReason] = useState("Awaiting claim upload.");
  const [claimFormFileName, setClaimFormFileName] = useState("");
  const [supportingFileNames, setSupportingFileNames] = useState<string[]>([]);

  const login = () => {
    if (username === "hospital_admin" && password === "demo123") {
      setLoggedIn(true);
      setPage("dashboard");
    } else {
      alert("Invalid portal credentials");
    }
  };

  const submitClaim = () => {
    const ref = "TIP-CLM-" + Date.now().toString().slice(-6);
    setPortalRef(ref);
    setStatus("CLAIM_UPLOADED");
    setReason("Claim form and supporting documents uploaded successfully.");
    setPage("verification-status");

    setTimeout(() => {
      setStatus("DOCUMENTS_VERIFIED");
      setReason("Mandatory documents verified by portal.");
    }, 2500);

    setTimeout(() => {
      setStatus("UNDER_PROCESSING");
      setReason("Claim is under insurer processing.");
    }, 5000);

    setTimeout(() => {
      setStatus("APPROVED");
      setReason("Claim approved for settlement.");
    }, 8000);
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow">
          <h1 className="text-2xl font-bold text-slate-900">
            Token Insurance Portal
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Partner portal simulator for Indian insurer / TPA claim submission.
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
              className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white"
            >
              Login
            </button>
          </div>

          <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
            Demo credentials: <b>hospital_admin</b> / <b>demo123</b>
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
          ? "bg-blue-600 text-white"
          : "text-slate-700 hover:bg-slate-100"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="border-b bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Token Insurance Portal
            </h1>
            <p className="text-xs text-slate-500">
              External insurer/TPA portal simulator running on port 3001
            </p>
          </div>

          <button
            onClick={() => setLoggedIn(false)}
            className="rounded-xl border px-4 py-2 text-sm font-semibold"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="grid min-h-[calc(100vh-73px)] grid-cols-[260px_1fr]">
        <aside className="border-r bg-white p-4">
          <div className="space-y-2">
            {menuItem("Dashboard", "dashboard", "dashboard-menu")}

            <div className="pt-3 text-xs font-bold uppercase text-slate-400">
              Claims
            </div>
            {menuItem("Upload Claim", "upload-claim", "upload-claim-menu")}
            {menuItem(
              "Verification Status",
              "verification-status",
              "verification-status-menu",
            )}
            {menuItem("Claim Query", "claim-query", "claim-query-menu")}

            <div className="pt-3 text-xs font-bold uppercase text-slate-400">
              Operations
            </div>
            {menuItem("Payments", "payments", "payments-menu")}
            {menuItem("Reports", "reports", "reports-menu")}
            {menuItem("Admin", "admin", "admin-menu")}
          </div>
        </aside>

        <main className="p-6">
          {page === "dashboard" && (
            <div className="space-y-4">
              <div className="rounded-3xl bg-slate-950 p-6 text-white">
                <h2 className="text-3xl font-bold">Portal Dashboard</h2>
                <p className="mt-2 text-sm text-slate-300">
                  Submit claims, upload documents, and track verification
                  status.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-4">
                <Card label="Submitted Claims" value={portalRef ? "1" : "0"} />
                <Card
                  label="Verified"
                  value={status === "APPROVED" ? "1" : "0"}
                />
                <Card
                  label="Under Processing"
                  value={status === "UNDER_PROCESSING" ? "1" : "0"}
                />
                <Card
                  label="Queries"
                  value={status === "QUERY_RAISED" ? "1" : "0"}
                />
              </div>
            </div>
          )}

          {page === "upload-claim" && (
            <div className="rounded-3xl bg-white p-6 shadow">
              <h2 className="text-2xl font-bold text-slate-900">
                Upload Claim
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Upload generated claim form and supporting hospital documents.
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <Field
                  testId="claim-id"
                  label="Claim ID"
                  value={claimId}
                  onChange={setClaimId}
                />
                <Field
                  testId="patient-name"
                  label="Patient Name"
                  value={patientName}
                  onChange={setPatientName}
                />
                <Field
                  testId="policy-number"
                  label="Policy Number"
                  value={policyNumber}
                  onChange={setPolicyNumber}
                />
                <Field
                  testId="claim-amount"
                  label="Claim Amount"
                  value={claimAmount}
                  onChange={setClaimAmount}
                />

                <div>
                  <label className="text-sm font-semibold text-slate-600">
                    Claim Form PDF
                  </label>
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
                    <div
                      data-testid="claim-form-file-name"
                      className="mt-2 text-xs text-emerald-700"
                    >
                      Uploaded: {claimFormFileName}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-600">
                    Supporting Documents
                  </label>
                  <input
                    data-testid="supporting-docs-file"
                    type="file"
                    multiple
                    className="mt-1 w-full rounded-xl border p-3"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []).map(
                        (f) => f.name,
                      );
                      setSupportingFileNames(files);
                    }}
                  />

                  {supportingFileNames.length > 0 && (
                    <div
                      data-testid="supporting-docs-file-names"
                      className="mt-2 space-y-1 text-xs text-emerald-700"
                    >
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
                className="mt-6 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white"
              >
                Submit Claim
              </button>
            </div>
          )}

          {page === "verification-status" && (
            <div className="rounded-3xl bg-white p-6 shadow">
              <h2 className="text-2xl font-bold text-slate-900">
                Verification Status
              </h2>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <StatusBox label="Portal Claim Ref" value={portalRef || "—"} />
                <StatusBox
                  label="Portal Status"
                  value={status}
                  testId="portal-status"
                />
                <StatusBox label="Claim ID" value={claimId} />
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

          {["claim-query", "payments", "reports", "admin"].includes(page) && (
            <div className="rounded-3xl bg-white p-6 shadow">
              <h2 className="text-2xl font-bold capitalize text-slate-900">
                {page.replace("-", " ")}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Placeholder menu for realistic portal navigation.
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
