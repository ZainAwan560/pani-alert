// Severity + status badges and severity helpers.
export const sevClass = (s) => (s >= 85 ? "critical" : s >= 68 ? "high" : s >= 45 ? "medium" : "low");
export const sevColor = (s) => ({ critical: "#E4572E", high: "#D98A1F", medium: "#B8A11C", low: "#1E7A4C" })[sevClass(s)];

export const StatusBadge = ({ status }) => (
  <span className={`statusPill st-${String(status).replace(" ", "")}`}>{status}</span>
);
// Backwards-compatible alias
export const StatusPill = StatusBadge;

export const SeverityBadge = ({ score, priority }) => (
  <span className={`priorityTag p-${sevClass(score)}`}>{priority || `${score}/100`}</span>
);
