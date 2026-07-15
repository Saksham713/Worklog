import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listStudentsRequest } from "../../api/faculty.api";
import Card from "../../components/ui/Card";

export default function FacultyDashboard() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await listStudentsRequest();
      setStudents(data.data.students);
      setLoading(false);
    })();
  }, []);

  if (loading) return <p className="text-sm text-ink-soft">Loading students…</p>;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Student diaries</h1>
        <p className="text-sm text-ink-soft mt-1">
          {students.length} student{students.length === 1 ? "" : "s"} · open any student to review their weekly logs.
        </p>
      </div>

      <Card padded={false}>
        <div className="divide-y divide-ink/5">
          {students.length === 0 ? (
            <p className="text-sm text-ink-soft p-6">No students have registered yet.</p>
          ) : (
            students.map((s) => (
              <Link
                key={s.id}
                to={`/faculty/students/${s.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-surface transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">{s.name}</p>
                  <p className="text-xs text-ink-faint mt-0.5">{s.company || "Company not set"}</p>
                </div>
                <div className="flex items-center gap-6 text-right">
                  <div>
                    <p className="text-xs text-ink-faint">Submitted</p>
                    <p className="text-sm font-semibold text-ink">{s.logsSubmitted} / {s.totalWeeks}</p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-faint">Approved</p>
                    <p className="text-sm font-semibold text-success">{s.logsApproved}</p>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
