import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { listStudentLogsRequest } from "../../api/faculty.api";
import { formatDate } from "../../utils/date";
import Card, { CardHeader } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";

export default function FacultyStudentLogs() {
  const { studentId } = useParams();
  const [student, setStudent] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await listStudentLogsRequest(studentId);
      setStudent(data.data.student);
      setLogs(data.data.logs);
      setLoading(false);
    })();
  }, [studentId]);

  if (loading) return <p className="text-sm text-ink-soft">Loading logs…</p>;

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <Link to="/faculty" className="text-xs text-ink-faint hover:text-ink-soft">
          ← Back to all students
        </Link>
        <h1 className="font-display text-2xl font-bold text-ink mt-1">{student.name}</h1>
        <p className="text-sm text-ink-soft mt-1">
          {student.company || "Company not set"} · {student.totalWeeks} week internship
        </p>
      </div>

      <Card>
        <CardHeader title={`${logs.length} weekly log${logs.length === 1 ? "" : "s"}`} />
        {logs.length === 0 ? (
          <p className="text-sm text-ink-soft">This student hasn't filled in any logs yet.</p>
        ) : (
          <div className="flex flex-col divide-y divide-ink/5">
            {logs.map((log) => (
              <div key={log.id} className="flex items-center justify-between py-4">
                <div>
                  <p className="text-sm font-semibold text-ink">Week {log.weekNumber}</p>
                  <p className="text-xs text-ink-faint mt-0.5">
                    {formatDate(log.dateFrom)} – {formatDate(log.dateTo)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge status={log.status} />
                  <Link to={`/faculty/logs/${log.id}`} className="text-sm text-brand-600 font-medium">
                    Review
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
