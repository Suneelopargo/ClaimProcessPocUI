import { useState } from "react";
import { searchPatients } from "../services/api";
import type { Patient } from "../types/patient";
import PatientCard from "../components/PatientCard";
import WorkflowHeader from "../components/WorkflowHeader";

export default function PatientSearchPage({
  onSelect,
}: {
  onSelect: (p: Patient) => void;
}) {
  const [mrNo, setMrNo] = useState("MR00014057");
  const [patients, setPatients] = useState<Patient[]>([]);

  const handleSearch = async () => {
    const data = await searchPatients({
      mrNo,
      patientName: "",
      phone: "",
      location: "FADSH2020",
      locationType: "HT",
    });

    setPatients(data);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-6">

        <div className="bg-white p-6 rounded-2xl shadow">
          <h1 className="text-3xl font-bold">Patient Search</h1>
          <WorkflowHeader />

          <input
            className="mt-4 w-full border p-3 rounded-lg"
            value={mrNo}
            onChange={(e) => setMrNo(e.target.value)}
          />

          <button
            onClick={handleSearch}
            className="mt-3 bg-blue-600 text-white px-5 py-2 rounded-lg"
          >
            Search
          </button>
        </div>

        <div className="grid gap-4 grid-cols-2">
          {patients.map((p, i) => (
            <PatientCard key={i} patient={p} onSelect={onSelect} />
          ))}
        </div>
      </div>
    </div>
  );
}