"use client";
import { useCallback, useEffect, useState } from "react";

// Loads reports from the backend (/api/reports -> MongoDB when
// MONGODB_URI is set) so every page — home queue, map, feed, detail,
// dashboard — shows the same live data. No report data is hardcoded in
// the frontend; if the API is unreachable the UI shows an honest
// offline/empty state instead of fake data.
export function useReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [supported, setSupported] = useState([]);

  useEffect(() => {
    try {
      setSupported(JSON.parse(localStorage.getItem("paani-supported") || "[]"));
    } catch {}
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/reports", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) setReports(data.reports || []);
      } catch {
        if (!cancelled) {
          setOffline(true);
          setReports([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const patchLocal = useCallback((id, patch) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const support = useCallback(async (id) => {
    let already = false;
    setSupported((prev) => {
      if (prev.includes(id)) { already = true; return prev; }
      const next = [...prev, id];
      try { localStorage.setItem("paani-supported", JSON.stringify(next)); } catch {}
      return next;
    });
    if (already) return;
    patchLocal(id, {}); // trigger render; count updated below
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, support: r.support + 1 } : r)));
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "support" }),
      });
      if (res.ok) {
        const { report } = await res.json();
        patchLocal(id, { support: report.support });
      }
    } catch {}
  }, [patchLocal]);

  const setStatus = useCallback(async (id, status) => {
    patchLocal(id, { status });
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { report } = await res.json();
      patchLocal(id, { status: report.status });
      return true;
    } catch {
      return false;
    }
  }, [patchLocal]);

  return { reports, setReports, loading, offline, supported, support, setStatus };
}

export function reportStats(reports) {
  const total = reports.length;
  const critical = reports.filter((r) => r.score >= 85).length;
  const resolved = reports.filter((r) => r.status === "Resolved").length;
  const inProgress = reports.filter((r) => r.status === "In Progress").length;
  return {
    total, critical, resolved, inProgress,
    rate: total ? Math.round((resolved / total) * 100) : 0,
    saved: (resolved * 12500 + inProgress * 6000).toLocaleString(),
  };
}
