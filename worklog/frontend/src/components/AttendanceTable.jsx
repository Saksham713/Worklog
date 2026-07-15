import { DAYS, dayLabel, calculateDailyHours, calculateWeeklyTotal } from "../utils/hours";

/**
 * AttendanceTable
 * `rows` is a map keyed by day: { MONDAY: { date, inTime, outTime, taskDescription }, ... }
 * `onChange(day, field, value)` is called on every edit (editable mode only).
 */
export default function AttendanceTable({ rows, onChange, readOnly = false }) {
  const rowList = DAYS.map((day) => ({ day, ...(rows[day] || {}) }));
  const total = calculateWeeklyTotal(
    rowList.map((r) => ({ totalHours: calculateDailyHours(r.inTime, r.outTime) }))
  );

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-ink/10">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
              <th className="px-3 py-3 w-32">Date &amp; Day</th>
              <th className="px-3 py-3 w-24">In-time</th>
              <th className="px-3 py-3 w-24">Out-time</th>
              <th className="px-3 py-3 w-24">Total hrs</th>
              <th className="px-3 py-3">Brief description of tasks executed</th>
            </tr>
          </thead>
          <tbody>
            {rowList.map((row) => {
              const hours = calculateDailyHours(row.inTime, row.outTime);
              return (
                <tr key={row.day} className="border-t border-ink/5 align-top">
                  <td className="px-3 py-2.5">
                    <p className="font-medium text-ink">{dayLabel(row.day)}</p>
                    {readOnly ? (
                      <p className="text-xs text-ink-faint mt-1">{row.date ? new Date(row.date).toLocaleDateString() : "—"}</p>
                    ) : (
                      <input
                        type="date"
                        value={row.date ? String(row.date).slice(0, 10) : ""}
                        onChange={(e) => onChange(row.day, "date", e.target.value)}
                        className="mt-1 w-full rounded-lg border border-ink/10 px-2 py-1 text-xs focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                      />
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {readOnly ? (
                      <span>{row.inTime || "—"}</span>
                    ) : (
                      <input
                        type="time"
                        value={row.inTime || ""}
                        onChange={(e) => onChange(row.day, "inTime", e.target.value)}
                        className="w-full rounded-lg border border-ink/10 px-2 py-1 text-xs focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                      />
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {readOnly ? (
                      <span>{row.outTime || "—"}</span>
                    ) : (
                      <input
                        type="time"
                        value={row.outTime || ""}
                        onChange={(e) => onChange(row.day, "outTime", e.target.value)}
                        className="w-full rounded-lg border border-ink/10 px-2 py-1 text-xs focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                      />
                    )}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-ink">{hours > 0 ? `${hours}h` : "—"}</td>
                  <td className="px-3 py-2.5">
                    {readOnly ? (
                      <span className="text-ink-soft">{row.taskDescription || "—"}</span>
                    ) : (
                      <textarea
                        value={row.taskDescription || ""}
                        onChange={(e) => onChange(row.day, "taskDescription", e.target.value)}
                        rows={2}
                        placeholder="What did you work on?"
                        className="w-full rounded-lg border border-ink/10 px-2 py-1.5 text-xs focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
                      />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex justify-end">
        <span className="rounded-lg bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-600">
          Total hours worked this week: {total}
        </span>
      </div>
    </div>
  );
}
