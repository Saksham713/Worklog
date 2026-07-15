import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listWeeklyLogsRequest, downloadWeeklyLogPdf } from "../../api/weeklyLog.api";
import { formatDate } from "../../utils/date";
import Card, { CardHeader } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";

const FILTERS = ["ALL", "DRAFT", "SUBMITTED", "APPROVED"];

export default function PreviousLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    (async () => {
      const { data } = await listWeeklyLogsRequest();
      setLogs(data.data.logs);
      setLoading(false);
    })();
  }, []);

  const visible = logs
    .slice()
    .sort((a, b) => b.weekNumber - a.weekNumber)
    .filter((log) => filter === "ALL" || log.status === filter);

  if (loading) return <p className="text-sm text-ink-soft">Loading your logs…</p>;

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <Link to="/dashboard" className="text-xs text-ink-faint hover:text-ink-soft">
          ← Back to dashboard
        </Link>
        <h1 className="font-display text-2xl font-bold text-ink mt-1">Previous logs</h1>
        <p className="text-sm text-ink-soft mt-1">Every weekly diary and attendance log you've filled in.</p>
      </div>

      <div className="flex gap-1 rounded-xl bg-white border border-ink/5 p-1 w-fit shadow-soft">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors capitalize ${
              filter === f ? "bg-brand-600 text-white" : "text-ink-soft hover:text-ink"
            }`}
          >
            {f.toLowerCase()}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader title={`${visible.length} log${visible.length === 1 ? "" : "s"}`} />
        {visible.length === 0 ? (
          <p className="text-sm text-ink-soft">No logs match this filter yet.</p>
        ) : (
          <div className="flex flex-col divide-y divide-ink/5">
            {visible.map((log) => (
              <div key={log.id} className="flex items-center justify-between py-4 gap-4">
                <div>
                  <p className="text-sm font-semibold text-ink">Week {log.weekNumber}</p>
                  <p className="text-xs text-ink-faint mt-0.5">
                    {formatDate(log.dateFrom)} – {formatDate(log.dateTo)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge status={log.status} />
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => downloadWeeklyLogPdf(log.id, `WorkLog_Week${log.weekNumber}.pdf`)}
                  >
                    PDF
                  </Button>
                  <Link to={`/logs/${log.id}`} className="text-sm text-brand-600 font-medium">
                    Open
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
