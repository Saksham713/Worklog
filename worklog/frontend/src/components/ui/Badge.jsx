const STYLES = {
  DRAFT: "bg-ink-faint/10 text-ink-soft",
  SUBMITTED: "bg-pending-tint text-pending",
  APPROVED: "bg-success-tint text-success",
};

const LABELS = {
  DRAFT: "Draft",
  SUBMITTED: "Awaiting approval",
  APPROVED: "Approved",
};

export default function Badge({ status, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        STYLES[status] || STYLES.DRAFT
      } ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {LABELS[status] || status}
    </span>
  );
}
