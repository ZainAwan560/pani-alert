"use client";
import { Counter } from "./ui";

// One KPI cell in the dashboard stat row (value animates on view).
export default function StatCard({ label, value, suffix = "", unit = "", className = "" }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className={className || undefined}>
        {typeof value === "number" ? <Counter value={value} suffix={suffix} /> : value}
        {unit && <span> {unit}</span>}
      </dd>
    </div>
  );
}

// Horizontal bar row for dashboard charts.
export function BarRow({ label, value, max, alert = false }) {
  return (
    <div className="barRow">
      <span className="barLabel">{label}</span>
      <span className="barTrack">
        <span className={`barFill${alert ? " barAlert" : ""}`} style={{ width: `${(value / max) * 100}%` }} />
      </span>
      <span className="barValue">{value}</span>
    </div>
  );
}
