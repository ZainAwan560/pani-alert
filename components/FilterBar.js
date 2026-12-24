"use client";
import { AREAS, TYPES } from "../lib/constants";
import { IconSearch } from "./icons";

// Search + type/status/area filters for the live reports feed.
export default function FilterBar({ query, setQuery, fType, setFType, fStatus, setFStatus, fArea, setFArea }) {
  return (
    <div className="filterBar">
      <div className="searchBox">
        <IconSearch size={17} />
        <input aria-label="Search reports" placeholder="Search area, location or issue…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <select aria-label="Filter by type" value={fType} onChange={(e) => setFType(e.target.value)}>
        <option value="all">All issue types</option>
        {TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
      </select>
      <select aria-label="Filter by status" value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
        <option value="all">All statuses</option><option>Reported</option><option>In Progress</option><option>Resolved</option>
      </select>
      <select aria-label="Filter by area" value={fArea} onChange={(e) => setFArea(e.target.value)}>
        <option value="all">All areas</option>
        {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
      </select>
    </div>
  );
}
