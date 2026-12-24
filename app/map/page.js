"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { TYPES } from "../../lib/constants";
import { IconArrow, PageHead, Reveal } from "../../components/ui";
import { IconLocate } from "../../components/icons";
import { Skeleton } from "../../components/Skeleton";
import PinCard from "../../components/PinCard";
import { useReports } from "../../hooks/useReports";
import MapView from "../../components/MapView";

const STATUSES = ["All statuses", "Reported", "In Progress", "Resolved"];

export default function MapPage() {
  const { reports, loading } = useReports();
  const [pinReport, setPinReport] = useState(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [userLocation, setUserLocation] = useState(null);
  const [geoMsg, setGeoMsg] = useState("");
  const [locating, setLocating] = useState(false);

  const visible = useMemo(
    () =>
      reports.filter(
        (r) =>
          (typeFilter === "all" || r.type === typeFilter) &&
          (statusFilter === "All statuses" || r.status === statusFilter)
      ),
    [reports, typeFilter, statusFilter]
  );
  const topCritical = [...reports].sort((a, b) => b.score - a.score).slice(0, 3);

  function nearMe() {
    if (!("geolocation" in navigator)) {
      setGeoMsg("Is browser mein location available nahi hai.");
      return;
    }
    setLocating(true);
    setGeoMsg("Location dhoond rahe hain…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
        setGeoMsg("Map aap ki location par centre ho gaya hai — neela nuqta aap hain.");
      },
      (err) => {
        setLocating(false);
        setGeoMsg(
          err.code === err.PERMISSION_DENIED
            ? "Location permission nahi mili. Map ko drag/zoom kar ke apna ilaqa dekhein."
            : "Location nahi mil saki. Dobara try karein."
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  }

  return (
    <main>
      <section className="section pageSection sectionTint">
        <div className="wrap">
          <PageHead no="02" title="City map" urdu="Sheher ka naqsha">
            Every open case, plotted at its exact coordinates on a real street map of Karachi.
            Marker colour is severity — signal orange means act now. Select a marker to inspect the case.
          </PageHead>

          <div className="mapToolbar">
            <div className="mapFilters">
              <label className="visuallyHidden" htmlFor="mapType">Filter by issue type</label>
              <select id="mapType" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="all">All issue types</option>
                {TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
              <label className="visuallyHidden" htmlFor="mapStatus">Filter by status</label>
              <select id="mapStatus" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <span className="resultCount">{visible.length} of {reports.length} cases on map</span>
            </div>
            <button type="button" className="btn btnInk btnSm" onClick={nearMe} disabled={locating}>
              <IconLocate size={16} /> {locating ? "Locating…" : "Near me"}
            </button>
          </div>
          {geoMsg && <p className="geoMsg" role="status">{geoMsg}</p>}

          {loading ? <Skeleton /> : (
            <Reveal>
              <div className="mapLayout">
                <div className="mapRealWrap">
                  <MapView
                    reports={visible}
                    onSelect={setPinReport}
                    selectedId={pinReport?.id}
                    userLocation={userLocation}
                    fitReports
                    zoom={12}
                    className="leafletMap"
                    ariaLabel="Street map of Karachi with water report markers"
                  />
                  <div className="mapLegend mapLegendReal">
                    <span><i style={{ background: "#E4572E" }} />Critical 85+</span>
                    <span><i style={{ background: "#D98A1F" }} />High 68–84</span>
                    <span><i style={{ background: "#B8A11C" }} />Medium 45–67</span>
                    <span><i style={{ background: "#1E7A4C" }} />Low under 45</span>
                  </div>
                </div>

                <aside className="mapSide">
                  <p className="microLabel">Selected case</p>
                  {pinReport ? (
                    <PinCard report={pinReport} />
                  ) : (
                    <p className="mapHint">Select any marker on the map. The highest-severity cases right now are in {topCritical.map((r) => r.area).join(", ")}.</p>
                  )}
                  <p className="mapNote">
                    Real street map (OpenStreetMap). Every report carries exact GPS coordinates from the
                    reporter&rsquo;s pin, so a repair crew can navigate straight to the spot.
                  </p>
                  <Link className="textBtn" href="/reports">Browse all live reports<IconArrow size={15} /></Link>
                </aside>
              </div>
            </Reveal>
          )}
        </div>
      </section>
    </main>
  );
}
