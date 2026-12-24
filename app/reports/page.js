"use client";
import { useState } from "react";
import Link from "next/link";
import { PageHead, typeOf } from "../../components/ui";
import { Skeleton } from "../../components/Skeleton";
import FilterBar from "../../components/FilterBar";
import { ReportCard } from "../../components/ReportCard";
import EmptyState from "../../components/EmptyState";
import { useReports } from "../../hooks/useReports";

export default function ReportsPage() {
  const { reports, loading, offline, supported, support } = useReports();
  const [query, setQuery] = useState("");
  const [fType, setFType] = useState("all");
  const [fStatus, setFStatus] = useState("all");
  const [fArea, setFArea] = useState("all");

  const filtered = reports.filter((r) =>
    (fType === "all" || r.type === fType) &&
    (fStatus === "all" || r.status === fStatus) &&
    (fArea === "all" || r.area === fArea) &&
    (query.trim() === "" || `${r.area} ${r.location} ${r.description} ${typeOf(r.type).label}`.toLowerCase().includes(query.toLowerCase()))
  );
  const hasFilters = query || fType !== "all" || fStatus !== "all" || fArea !== "all";

  function clearFilters() {
    setQuery(""); setFType("all"); setFStatus("all"); setFArea("all");
  }

  return (
    <main>
      <section className="section pageSection">
        <div className="wrap">
          <PageHead no="03" title="Live reports" urdu="Live reports">
            Open cases across the city, newest first. Support a case to push it up the queue —
            a mohalla that shows up together gets heard.
          </PageHead>

          <FilterBar query={query} setQuery={setQuery} fType={fType} setFType={setFType}
            fStatus={fStatus} setFStatus={setFStatus} fArea={fArea} setFArea={setFArea} />
          <p className="resultCount">
            {loading ? "Loading cases…" : `${filtered.length} of ${reports.length} cases shown`}
            {offline && " · backend unreachable — check MongoDB connection"}
            {hasFilters && <> · <button className="textBtn inlineClear" onClick={clearFilters}>Clear filters</button></>}
          </p>

          {loading ? <Skeleton /> : (
            <div className="feedTable" role="list">
              <div className="feedHead" aria-hidden="true">
                <span>Case</span><span>Area &amp; location</span><span>Status</span><span className="num">Severity</span><span className="num">Support</span><span />
              </div>
              {filtered.map((r) => (
                <ReportCard key={r.id} report={r} supported={supported.includes(r.id)} onSupport={support} />
              ))}
              {filtered.length === 0 && (
                <EmptyState title="No cases match those filters." onClear={clearFilters}>
                  Try a different area or issue type — or be the first to report it.
                </EmptyState>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
