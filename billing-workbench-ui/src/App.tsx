import { useState } from "react";
import ClaimsCommandCenter from "./pages/ClaimsCommandCenter";
import ClaimOpsDashboard from "./pages/ClaimOpsDashboard";
import PatientSearchPage from "./pages/PatientSearchPage";
import PatientDashboard from "./pages/PatientDashboard";
import type { Patient } from "./types/patient";

type View = "us-claims" | "india-claims" | "us-patient-search" | "us-workbench";

export default function App() {
  const [view, setView] = useState<View>("india-claims");
  const [patient, setPatient] = useState<Patient | null>(null);

  const openWorkbench = (selectedPatient?: Patient) => {
    if (selectedPatient) {
      setPatient(selectedPatient);
      setView("us-workbench");
      return;
    }

    setPatient(null);
    setView("us-patient-search");
  };

  const navButtonClass = (active: boolean) =>
    `rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
      active
        ? "bg-slate-900 text-white shadow-sm"
        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
    }`;

  const activeTopTab =
    view === "us-claims" || view === "us-patient-search" || view === "us-workbench"
      ? "us-claims"
      : "india-claims";

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="sticky top-0 z-20 border-b bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] flex-wrap gap-3">
          <button
            onClick={() => setView("us-claims")}
            className={navButtonClass(activeTopTab === "us-claims")}
          >
            US Claim Processing
          </button>

          <button
            onClick={() => setView("india-claims")}
            className={navButtonClass(activeTopTab === "india-claims")}
          >
            India Claim Processing
          </button>
        </div>
      </div>

      {view === "us-claims" && (
        <ClaimsCommandCenter onOpenWorkbench={openWorkbench} />
      )}

      {view === "us-patient-search" && (
        <PatientSearchPage
          onSelect={(selectedPatient) => {
            setPatient(selectedPatient);
            setView("us-workbench");
          }}
        />
      )}

      {view === "us-workbench" && patient && (
        <PatientDashboard
          patient={patient}
          onBack={() => setView("us-claims")}
        />
      )}

      {view === "india-claims" && <ClaimOpsDashboard />}
    </div>
  );
}