import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import {
  getWeeklyLogRequest,
  createWeeklyLogRequest,
  updateWeeklyLogRequest,
  submitWeeklyLogRequest,
  saveSignatureRequest,
  downloadWeeklyLogPdf,
} from "../../api/weeklyLog.api";
import { getMyProfileRequest } from "../../api/student.api";
import { DAYS } from "../../utils/hours";
import { weekDateRange } from "../../utils/date";
import Card, { CardHeader } from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import TextArea from "../../components/ui/TextArea";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import AttendanceTable from "../../components/AttendanceTable";
import SignaturePad from "../../components/SignaturePad";

const emptyDiary = {
  weekNumber: "",
  dateFrom: "",
  dateTo: "",
  tasksAssigned: "",
  activitiesPerformed: "",
  keyLearnings: "",
  additionalRemarks: "",
};

export default function WeeklyDiaryForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isNew = !id;

  const [logId, setLogId] = useState(id ? Number(id) : null);
  const [status, setStatus] = useState("DRAFT");
  const [diary, setDiary] = useState(emptyDiary);
  const [attendance, setAttendance] = useState({});
  const [signatures, setSignatures] = useState({});
  const [tab, setTab] = useState("diary");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const readOnly = status !== "DRAFT";

  useEffect(() => {
    (async () => {
      if (isNew) {
        const week = Number(searchParams.get("week")) || 1;
        const { data } = await getMyProfileRequest();
        const range = weekDateRange(data.data.student.internshipStart, week);
        setDiary({ ...emptyDiary, weekNumber: week, dateFrom: range.from, dateTo: range.to });
      } else {
        const { data } = await getWeeklyLogRequest(id);
        const log = data.data.log;
        setLogId(log.id);
        setStatus(log.status);
        setDiary({
          weekNumber: log.weekNumber,
          dateFrom: log.dateFrom.slice(0, 10),
          dateTo: log.dateTo.slice(0, 10),
          tasksAssigned: log.tasksAssigned,
          activitiesPerformed: log.activitiesPerformed,
          keyLearnings: log.keyLearnings || "",
          additionalRemarks: log.additionalRemarks || "",
        });
        const attMap = {};
        log.attendance.forEach((row) => {
          attMap[row.day] = row;
        });
        setAttendance(attMap);
        const sigMap = {};
        log.signatures.forEach((s) => {
          sigMap[s.role] = s;
        });
        setSignatures(sigMap);
      }
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const attendanceArray = useMemo(
    () => DAYS.map((day) => ({ day, ...(attendance[day] || {}) })),
    [attendance]
  );

  const handleAttendanceChange = (day, field, value) => {
    setAttendance((prev) => ({ ...prev, [day]: { ...prev[day], day, [field]: value } }));
  };

  const handleSaveDraft = async () => {
    setError("");
    setSaving(true);
    setSaved(false);
    try {
      const payload = { ...diary, attendance: attendanceArray };
      if (logId) {
        const { data } = await updateWeeklyLogRequest(logId, payload);
        setStatus(data.data.log.status);
      } else {
        const { data } = await createWeeklyLogRequest(payload);
        setLogId(data.data.log.id);
        setStatus(data.data.log.status);
        navigate(`/logs/${data.data.log.id}`, { replace: true });
      }
      setSaved(true);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your draft.");
    } finally {
      setSaving(false);
    }
  };

  const handleSignature = (role) => async (imageData, type) => {
    if (!logId) return;
    const { data } = await saveSignatureRequest(logId, { role, type, imageData });
    setSignatures((prev) => ({ ...prev, [role]: data.data.signature }));
  };

  const handleSubmit = async () => {
    setError("");
    setSubmitting(true);
    try {
      const { data } = await submitWeeklyLogRequest(logId);
      setStatus(data.data.log.status);
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit this log.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-sm text-ink-soft">Loading…</p>;

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/dashboard" className="text-xs text-ink-faint hover:text-ink-soft">
            ← Back to dashboard
          </Link>
          <h1 className="font-display text-2xl font-bold text-ink mt-1">
            Week {diary.weekNumber || "—"} diary
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Badge status={status} />
          {logId && (
            <Button variant="secondary" size="sm" onClick={() => downloadWeeklyLogPdf(logId, `WorkLog_Week${diary.weekNumber}.pdf`)}>
              Download PDF
            </Button>
          )}
        </div>
      </div>

      {readOnly && (
        <div className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-700">
          This log has been {status === "APPROVED" ? "approved" : "submitted"} and is now locked from editing.
        </div>
      )}

      <div className="flex gap-1 rounded-xl bg-white border border-ink/5 p-1 w-fit shadow-soft">
        <TabButton active={tab === "diary"} onClick={() => setTab("diary")}>
          Weekly diary
        </TabButton>
        <TabButton active={tab === "attendance"} onClick={() => setTab("attendance")}>
          Attendance log
        </TabButton>
      </div>

      {tab === "diary" ? (
        <Card>
          <CardHeader title="Student Diary (Log) Weekly Recording" subtitle="Matches the college's paper diary form." />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            <Input
              label="Week number"
              type="number"
              min="1"
              required
              disabled={!isNew || readOnly}
              value={diary.weekNumber}
              onChange={(e) => setDiary({ ...diary, weekNumber: e.target.value })}
            />
            <Input
              label="Date from"
              type="date"
              required
              disabled={readOnly}
              value={diary.dateFrom}
              onChange={(e) => setDiary({ ...diary, dateFrom: e.target.value })}
            />
            <Input
              label="Date to"
              type="date"
              required
              disabled={readOnly}
              value={diary.dateTo}
              onChange={(e) => setDiary({ ...diary, dateTo: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
            <TextArea
              label="Tasks assigned"
              required
              disabled={readOnly}
              rows={6}
              value={diary.tasksAssigned}
              onChange={(e) => setDiary({ ...diary, tasksAssigned: e.target.value })}
            />
            <TextArea
              label="Activities performed"
              required
              disabled={readOnly}
              rows={6}
              value={diary.activitiesPerformed}
              onChange={(e) => setDiary({ ...diary, activitiesPerformed: e.target.value })}
            />
            <TextArea
              label="Key learnings / skills acquired"
              disabled={readOnly}
              rows={6}
              value={diary.keyLearnings}
              onChange={(e) => setDiary({ ...diary, keyLearnings: e.target.value })}
            />
            <TextArea
              label="Additional remarks"
              disabled={readOnly}
              rows={6}
              value={diary.additionalRemarks}
              onChange={(e) => setDiary({ ...diary, additionalRemarks: e.target.value })}
            />
          </div>

          {logId ? (
            <SignaturePad
              label="Signature of Supervisor / Reporting Manager (Industry)"
              existingImage={signatures.SUPERVISOR?.imageData}
              savedAt={signatures.SUPERVISOR?.signedAt}
              onSave={handleSignature("SUPERVISOR")}
            />
          ) : (
            <p className="text-xs text-ink-faint">Save a draft to unlock the supervisor signature.</p>
          )}
        </Card>
      ) : (
        <Card>
          <CardHeader title="Weekly Attendance Log" subtitle="One row per day, Monday through Saturday." />
          <AttendanceTable rows={attendance} onChange={handleAttendanceChange} readOnly={readOnly} />

          <div className="grid sm:grid-cols-2 gap-4 mt-6">
            {logId ? (
              <>
                <SignaturePad
                  label="Student's signature"
                  existingImage={signatures.STUDENT?.imageData}
                  savedAt={signatures.STUDENT?.signedAt}
                  onSave={handleSignature("STUDENT")}
                />
                <SignaturePad
                  label="Industry Mentor signature & date"
                  existingImage={signatures.MENTOR?.imageData}
                  savedAt={signatures.MENTOR?.signedAt}
                  onSave={handleSignature("MENTOR")}
                />
              </>
            ) : (
              <p className="text-xs text-ink-faint sm:col-span-2">Save a draft to unlock signatures.</p>
            )}
          </div>
        </Card>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {!readOnly && (
        <div className="flex items-center gap-3">
          <Button onClick={handleSaveDraft} loading={saving} variant="secondary">
            Save draft
          </Button>
          <Button
            onClick={handleSubmit}
            loading={submitting}
            disabled={!logId || !signatures.SUPERVISOR}
          >
            Submit for approval
          </Button>
          {saved && <span className="text-xs text-success">Saved ✓</span>}
          {logId && !signatures.SUPERVISOR && (
            <span className="text-xs text-ink-faint">Add the supervisor signature to submit</span>
          )}
        </div>
      )}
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
