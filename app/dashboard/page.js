"use client";
import { useMemo } from "react";
import Link from "next/link";
import { TYPES } from "../../lib/constants";
import { IconArrow, PageHead, Reveal } from "../../components/ui";
import { Skeleton } from "../../components/Skeleton";
import StatCard, { BarRow } from "../../components/StatCard";
import { useReports, reportStats } from "../../hooks/useReports";

export default function DashboardPage() {
  const { reports, loading } = useReports();
  const stats = reportStats(reports);

  const byType = useMemo(() => TYPES.map((t) => ({ label: t.label, n: reports.filter((r) => r.type === t.id).length })), [reports]);
  const byArea = useMemo(() => {
    const m = {};
    reports.forEach((r) => (m[r.area] = (m[r.area] || 0) + 1));
    return Object.entries(m).map(([label, n]) => ({ label, n })).sort((a, b) => b.n - a.n).slice(0, 6);
  }, [reports]);
  const maxType = Math.max(1, ...byType.map((x) => x.n));
  const maxArea = Math.max(1, ...byArea.map((x) => x.n));

  return (
    <main>
      <section className="section pageSection sectionDark">
        <div className="wrap">
          <PageHead no="04" title="City dashboard" urdu="Sheher ka dashboard">
            The state of Karachi&rsquo;s water, from citizen reports. Figures come live from the
            reports backend — file a case on the Report page and this page moves.
          </PageHead>

          {loading ? <Skeleton text="Loading dashboard…" /> : (
            <>
              <dl className="kpiRow">
                <StatCard label="Total cases" value={stats.total} />
                <StatCard label="Critical (85+)" value={stats.critical} className="kpiAlert" />
                <StatCard label="In progress" value={stats.inProgress} />
                <StatCard label="Resolved" value={stats.resolved} className="kpiGood" />
                <StatCard label="Resolution rate" value={stats.rate} suffix="%" />
                <StatCard label="Est. water saved / day" value={stats.saved} unit="L" />
              </dl>

              <Reveal><div className="chartGrid">
                <div className="chartCard">
                  <h3>Cases by issue type</h3>
                  {byType.map((x) => <BarRow key={x.label} label={x.label} value={x.n} max={maxType} />)}
                  <p className="chartAxis">Number of open and resolved cases</p>
                </div>
                <div className="chartCard">
                  <h3>Most affected areas</h3>
                  {byArea.map((x, i) => <BarRow key={x.label} label={x.label} value={x.n} max={maxArea} alert={i === 0} />)}
                  <p className="chartAxis">Top six districts by case volume</p>
                </div>
              </div></Reveal>

              <div className="ctaRow dashCta">
                <Link className="btn btnSignal" href="/report">Report an issue<IconArrow size={17} /></Link>
                <Link className="btn btnGhostLight" href="/reports">Browse live reports</Link>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
