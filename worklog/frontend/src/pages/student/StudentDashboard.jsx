import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMyProfileRequest } from "../../api/student.api";
import { listWeeklyLogsRequest, downloadWeeklyLogPdf } from "../../api/weeklyLog.api";
import { formatDate } from "../../utils/date";
import Card, { CardHeader } from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import WeekProgressStrip from "../../components/WeekProgressStrip";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadOpen, setDownloadOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const [{ data: profileRes }, { data: logsRes }] = await Promise.all([
        getMyProfileRequest(),
        listWeeklyLogsRequest(),
      ]);
      setStudent(profileRes.data.student);
      setStats(profileRes.data.stats);
      setLogs(logsRes.data.logs);
      setLoading(false);
    })();
  }, []);

  const logsByWeek = logs.reduce((acc, log) => ({ ...acc, [log.weekNumber]: log }), {});
  const nextWeekNumber = (logs[logs.length - 1]?.weekNumber || 0) + 1;

  if (loading) {
    return <p className="text-sm text-ink-soft">Loading your dashboard…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Welcome back, {student.name.split(" ")[0]} 👋</h1>
        <p className="text-sm text-ink-soft mt-1">Here's where your internship diary stands.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Company" value={student.company || "Not set"} />
        <StatCard
          label="Duration"
          value={
            student.internshipStart
              ? `${formatDate(student.internshipStart)} – ${formatDate(student.internshipEnd)}`
              : "Not set"
          }
        />
        <StatCard label="Total weeks" value={student.totalWeeks || "—"} />
        <StatCard label="Approved logs" value={`${stats.approved} / ${stats.logsCreated || 0}`} />
      </div>

      <Card>
        <CardHeader
          title="This week's progress"
          subtitle="Every tile is one week of your internship diary."
        />
        <WeekProgressStrip totalWeeks={student.totalWeeks} logsByWeek={logsByWeek} />
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <ActionButton
          label="Fill weekly log"
          description={`Start Week ${nextWeekNumber}`}
          onClick={() => navigate(`/logs/new?week=${nextWeekNumber}`)}
        />
        <ActionButton
          label="View previous logs"
          description={`${logs.length} log${logs.length === 1 ? "" : "s"} so far`}
          onClick={() => navigate("/logs")}
        />
        <ActionButton
          label="Download PDF"
          description="Export any submitted week"
          onClick={() => setDownloadOpen(true)}
        />
      </div>

      <Card>
        <CardHeader title="Recent logs" action={<Link to="/logs" className="text-sm text-brand-600 font-medium">View all</Link>} />
        {logs.length === 0 ? (
          <p className="text-sm text-ink-soft">No logs yet — fill in Week 1 to get started.</p>
        ) : (
          <div className="flex flex-col divide-y divide-ink/5">
            {logs.slice(-5).reverse().map((log) => (
              <div key={log.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-ink">Week {log.weekNumber}</p>
                  <p className="text-xs text-ink-faint">
                    {formatDate(log.dateFrom)} – {formatDate(log.dateTo)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge status={log.status} />
                  <Link to={`/logs/${log.id}`} className="text-sm text-brand-600 font-medium">
                    Open
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={downloadOpen} onClose={() => setDownloadOpen(false)} title="Download a weekly PDF">
        {logs.length === 0 ? (
          <p className="text-sm text-ink-soft">You don't have any logs yet.</p>
        ) : (
          <div className="flex flex-col divide-y divide-ink/5 max-h-80 overflow-y-auto">
            {logs.slice().reverse().map((log) => (
              <div key={log.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-ink">Week {log.weekNumber}</p>
                  <Badge status={log.status} className="mt-1" />
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => downloadWeeklyLogPdf(log.id, `WorkLog_Week${log.weekNumber}.pdf`)}
                >
                  Download
                </Button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <Card className="p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">{label}</p>
      <p className="mt-1.5 text-lg font-semibold text-ink">{value}</p>
    </Card>
  );
}

function ActionButton({ label, description, onClick }) {
  return (
    <button
      onClick={onClick}
      className="text-left rounded-2xl border border-ink/5 bg-white p-5 shadow-card hover:border-brand-200 hover:shadow-soft transition-all"
    >
      <p className="text-sm font-semibold text-ink">{label}</p>
      <p className="text-xs text-ink-soft mt-1">{description}</p>
    </button>
  );
}
