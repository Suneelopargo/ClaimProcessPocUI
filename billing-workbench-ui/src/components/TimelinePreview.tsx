import { useEffect, useState } from "react";
import { getTimeline } from "../services/api";

type TimelineEvent = {
  eventType: string;
  eventMessage: string;
  eventData?: string;
  createdAt: string;
};

function getEventTone(eventType: string) {
  switch (eventType) {
    case "DRAFT_CREATED":
      return "border-slate-300 bg-slate-50 text-slate-700";
    case "UPDATED":
      return "border-sky-300 bg-sky-50 text-sky-700";
    case "SUBMITTED":
      return "border-blue-300 bg-blue-50 text-blue-700";
    case "ACCEPTED":
      return "border-emerald-300 bg-emerald-50 text-emerald-700";
    case "ADJUDICATED":
      return "border-amber-300 bg-amber-50 text-amber-700";
    case "REJECTED":
      return "border-amber-300 bg-amber-50 text-amber-700";
    case "DENIED":
      return "border-rose-300 bg-rose-50 text-rose-700";
    case "PAID":
    case "PAYMENT_POSTED":
      return "border-violet-300 bg-violet-50 text-violet-700";
    default:
      return "border-slate-300 bg-slate-50 text-slate-700";
  }
}

export default function TimelinePreview({
  claimId,
  refreshKey = 0,
  claimStatus = "",
}: {
  claimId?: number | null;
  refreshKey?: number;
  claimStatus?: string;
}) {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!claimId) {
      setEvents([]);
      return;
    }

    const loadTimeline = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getTimeline(claimId);
        setEvents(Array.isArray(data) ? data : []);
      } catch (err: any) {
        setError(err?.message || "Failed to load timeline.");
      } finally {
        setLoading(false);
      }
    };

    loadTimeline();
  }, [claimId, refreshKey]);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Timeline</h3>
          <p className="mt-1 text-xs text-slate-500">Claim lifecycle and payment audit trail.</p>
        </div>

        {claimStatus ? (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
            {claimStatus}
          </span>
        ) : null}
      </div>

      {!claimId && (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
          No claim yet. Timeline appears after claim creation.
        </div>
      )}

      {loading && <div className="mt-4 text-sm text-slate-500">Loading timeline...</div>}

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="mt-4 space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
        {events.map((e, i) => {
          const tone = getEventTone(e.eventType);

          return (
            <div
              key={`${e.eventType}-${e.createdAt}-${i}`}
              className="flex gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3"
            >
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${tone}`}>
                {i + 1}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-sm font-semibold text-slate-900">
                    {e.eventType.replaceAll("_", " ")}
                  </div>
                </div>

                <div className="mt-0.5 text-sm text-slate-600">{e.eventMessage}</div>
                <div className="mt-1 text-[11px] text-slate-400">
                  {new Date(e.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}