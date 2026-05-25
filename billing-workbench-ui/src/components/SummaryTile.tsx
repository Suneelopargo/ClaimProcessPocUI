export default function SummaryTile({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="bg-white p-4 rounded-xl border shadow-sm">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-gray-500 mt-2">{text}</p>
    </div>
  );
}