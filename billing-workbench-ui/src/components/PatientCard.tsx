import type { Patient } from "../types/patient";

export default function PatientCard({
  patient,
  onSelect,
}: {
  patient: Patient;
  onSelect: (p: Patient) => void;
}) {
  const mrn = patient.mrNo || patient.id;

  return (
    <div className="border rounded-2xl p-5 bg-white shadow hover:shadow-md transition">
      <h3 className="text-lg font-semibold">{patient.name}</h3>
      <p className="text-sm text-gray-500">MRN: {mrn}</p>

      <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
        <div>
          <div className="text-gray-500">DOB</div>
          <div>{patient.dob || "—"}</div>
        </div>
        <div>
          <div className="text-gray-500">Gender</div>
          <div>{patient.gender || "—"}</div>
        </div>
        <div>
          <div className="text-gray-500">Phone</div>
          <div>{patient.phone?.trim() || "—"}</div>
        </div>
        <div>
          <div className="text-gray-500">Email</div>
          <div>{patient.email || "—"}</div>
        </div>
      </div>

      <button
        onClick={() => onSelect(patient)}
        className="mt-4 w-full bg-black text-white py-2 rounded-lg"
      >
        Select Patient
      </button>
    </div>
  );
}