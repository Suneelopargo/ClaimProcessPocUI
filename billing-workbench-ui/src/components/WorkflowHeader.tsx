export default function WorkflowHeader() {
  const steps = [
    "Patient Search",
    "Eligibility",
    "Encounter",
    "Claim",
    "Payment",
    "Balance",
  ];

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {steps.map((s, i) => (
        <div
          key={s}
          className={`px-4 py-2 rounded-full text-sm font-medium ${
            i === 0
              ? "bg-blue-600 text-white"
              : "bg-white border text-gray-600"
          }`}
        >
          {s}
        </div>
      ))}
    </div>
  );
}