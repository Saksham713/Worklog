import { Link } from "react-router-dom";

const STATUS_STYLE = {
  APPROVED: "bg-success text-white border-success",
  SUBMITTED: "bg-pending-tint text-pending border-pending/40",
  DRAFT: "bg-brand-50 text-brand-600 border-brand-200",
  EMPTY: "bg-white text-ink-faint border-ink/10 border-dashed",
};

/**
 * Renders one marker per internship week (1..totalWeeks). Because the
 * content is a genuine sequence - a real 24-week internship timeline -
 * numbering here encodes real information rather than decorating it.
 */
export default function WeekProgressStrip({ totalWeeks, logsByWeek }) {
  const weeks = Array.from({ length: totalWeeks || 0 }, (_, i) => i + 1);

  if (!weeks.length) {
    return <p className="text-sm text-ink-faint">Set your total internship weeks in your profile to see progress here.</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {weeks.map((week) => {
        const log = logsByWeek[week];
        const status = log ? log.status : "EMPTY";
        const content = (
          <div
            className={`grid h-10 w-10 place-items-center rounded-xl border text-xs font-semibold transition-transform hover:scale-105 ${STATUS_STYLE[status]}`}
            title={`Week ${week}${log ? ` — ${status.charAt(0)}${status.slice(1).toLowerCase()}` : " — not started"}`}
          >
            {week}
          </div>
        );
        return log ? (
          <Link key={week} to={`/logs/${log.id}`}>
            {content}
          </Link>
        ) : (
          <div key={week}>{content}</div>
        );
      })}
    </div>
  );
}
