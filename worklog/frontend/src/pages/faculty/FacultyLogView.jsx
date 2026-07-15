import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getStudentLogRequest, approveLogRequest, downloadFacultyLogPdf } from "../../api/faculty.api";
import { formatDate } from "../../utils/date";
import Card, { CardHeader } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import AttendanceTable from "../../components/AttendanceTable";

export default function FacultyLogView() {
  const { id } = useParams();
  const [log, setLog] = useState(null);
  const [tab, setTab] = useState("diary");
  const [approving, setApproving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    const { data } = await getStudentLogRequest(id);
    setLog(data.data.log);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleApprove = async () => {
    setError("");
    setApproving(true);
    try {
      const { data } = await approveLogRequest(id);
      setLog(data.data.log);
    } catch (err) {
      setError(err.response?.data?.message || "Could not approve this log.");
    } finally {
      setApproving(false);
    }
  };

  if (!log) return <p className="text-sm text-ink-soft">Loading…</p>;

  const attendanceMap = {};
  log.attendance.forEach((row) => {
    attendanceMap[row.day] = row;
  });
  const signatureMap = {};
  log.signatures.forEach((s) => {
    signatureMap[s.role] = s;
  });

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <Link to={`/faculty/students/${log.student.id}`} className="text-xs text-ink-faint hover:text-ink-soft">
            ← Back to {log.student.name}'s logs
          </Link>
          <h1 className="font-display text-2xl font-bold text-ink mt-1">Week {log.weekNumber} review</h1>
          <p className="text-sm text-ink-soft mt-1">
            {formatDate(log.dateFrom)} – {formatDate(log.dateTo)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge status={log.status} />
          <Button variant="secondary" size="sm" onClick={() => downloadFacultyLogPdf(log.id, `WorkLog_Week${log.weekNumber}_${log.student.name}.pdf`)}>
            Download PDF
          </Button>
          {log.status === "SUBMITTED" && (
            <Button size="sm" variant="success" onClick={handleApprove} loading={approving}>
              Mark as approved
            </Button>
          )}
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-1 rounded-xl bg-white border border-ink/5 p-1 w-fit shadow-soft">
        <TabButton active={tab === "diary"} onClick={() => setTab("diary")}>Weekly diary</TabButton>
        <TabButton active={tab === "attendance"} onClick={() => setTab("attendance")}>Attendance log</TabButton>
      </div>

      {tab === "diary" ? (
        <Card>
          <CardHeader title="Student Diary (Log) Weekly Recording" />
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Tasks assigned" value={log.tasksAssigned} />
            <Field label="Activities performed" value={log.activitiesPerformed} />
            <Field label="Key learnings / skills acquired" value={log.keyLearnings} />
            <Field label="Additional remarks" value={log.additionalRemarks} />
          </div>
          <div className="mt-5">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-faint mb-2">
              Signature of Supervisor / Reporting Manager (Industry)
            </p>
            <SignatureView signature={signatureMap.SUPERVISOR} />
          </div>
        </Card>
      ) : (
        <Card>
          <CardHeader title="Weekly Attendance Log" />
          <AttendanceTable rows={attendanceMap} readOnly onChange={() => {}} />
          <div className="grid sm:grid-cols-2 gap-5 mt-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-ink-faint mb-2">Student's signature</p>
              <SignatureView signature={signatureMap.STUDENT} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-ink-faint mb-2">Industry mentor signature</p>
              <SignatureView signature={signatureMap.MENTOR} />
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-ink-faint mb-1.5">{label}</p>
      <p className="text-sm text-ink-soft whitespace-pre-wrap">{value || "—"}</p>
    </div>
  );
}

function SignatureView({ signature }) {
  if (!signature) return <p className="text-sm text-ink-faint">Not signed yet.</p>;
  return (
    <div className="flex items-center gap-3">
      <img src={signature.imageData} alt="Signature" className="h-16 rounded-lg border border-ink/10 bg-white px-2" />
      <span className="text-xs text-ink-faint">{new Date(signature.signedAt).toLocaleDateString()}</span>
    </div>
  );
}

function TabButton({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
        active ? "bg-brand-600 text-white" : "text-ink-soft hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
