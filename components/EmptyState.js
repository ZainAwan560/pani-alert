import Link from "next/link";

// Empty / no-results state with recovery actions.
export default function EmptyState({ title, children, onClear }) {
  return (
    <div className="feedEmpty">
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      <div className="successActions centerActions">
        {onClear && <button className="btn btnGhost btnSm" onClick={onClear}>Clear filters</button>}
        <Link className="btn btnSignal btnSm" href="/report">Report an issue</Link>
      </div>
    </div>
  );
}
