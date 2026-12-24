"use client";
import { useEffect, useRef, useState } from "react";
import { KARACHI_CENTER } from "../lib/constants";
import { sevColor, typeOf } from "./ui";

// Real map: Leaflet + OpenStreetMap tiles (no API key).
// Props:
//  reports       array of reports with lat/lng -> severity pins
//  onSelect      (report) => void, pin click
//  selectedId    highlight a pin
//  pin           { lat, lng } single draggable/clickable pin (form + detail)
//  onPinMove     ({lat,lng}) => void, enables click-to-place + drag
//  userLocation  { lat, lng } distinct marker
//  center/zoom   initial view; fitReports to frame all pins
//  className     sizing class (leafletMap / leafletMapSm / leafletMapMini)
export default function MapView({
  reports = [],
  onSelect,
  selectedId,
  pin,
  pinColor = "#E4572E",
  onPinMove,
  userLocation,
  center,
  zoom = 12,
  fitReports = false,
  className = "leafletMap",
  ariaLabel = "Map of Karachi",
}) {
  const hostRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const pinMarkerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const cbRef = useRef({});
  cbRef.current = { onSelect, onPinMove };
  const [tilesFailed, setTilesFailed] = useState(false);
  const [ready, setReady] = useState(false);

  // Init once (Leaflet is browser-only; dynamic import keeps SSR clean).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !hostRef.current || mapRef.current) return;
      const start = center || pin || KARACHI_CENTER;
      const map = L.map(hostRef.current, {
        center: [start.lat, start.lng],
        zoom,
        scrollWheelZoom: true,
        attributionControl: true,
      });
      const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
      });
      let tileErrors = 0;
      tiles.on("tileerror", () => {
        tileErrors += 1;
        if (tileErrors >= 6) setTilesFailed(true);
      });
      tiles.on("tileload", () => setTilesFailed(false));
      tiles.addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = { L, map };
      if (cbRef.current.onPinMove) {
        map.on("click", (e) => cbRef.current.onPinMove({ lat: e.latlng.lat, lng: e.latlng.lng }));
      }
      setReady(true);
      setTimeout(() => map.invalidateSize(), 60);
    })();
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.map.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Report pins
  useEffect(() => {
    if (!ready || !mapRef.current) return;
    const { L, map } = mapRef.current;
    layerRef.current.clearLayers();
    const bounds = [];
    reports
      .filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lng))
      .forEach((r) => {
        const color = sevColor(r.score);
        const icon = L.divIcon({
          className: "paPinWrap",
          html: `<span class="paPin${selectedId === r.id ? " paPinSelected" : ""}" style="color:${color}"><svg width="28" height="34" viewBox="0 0 26 32" aria-hidden="true"><path d="M13 31S2.5 19.6 2.5 11.8a10.5 10.5 0 0 1 21 0C23.5 19.6 13 31 13 31Z" fill="currentColor"/><circle cx="13" cy="11.5" r="4" fill="#F7F5F0"/></svg></span>`,
          iconSize: [28, 34],
          iconAnchor: [14, 32],
          popupAnchor: [0, -30],
        });
        const marker = L.marker([r.lat, r.lng], { icon, title: `${r.area} — ${typeOf(r.type).label}` });
        marker.bindPopup(
          `<div class="paPopup"><strong>${r.area}</strong><span>${typeOf(r.type).label} · ${r.score}/100 · ${r.status}</span><span>${r.location}</span><a href="/reports/${r.id}">Open full case</a></div>`
        );
        marker.on("click", () => cbRef.current.onSelect && cbRef.current.onSelect(r));
        marker.addTo(layerRef.current);
        bounds.push([r.lat, r.lng]);
      });
    if (fitReports && bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36] });
    }
  }, [ready, reports, selectedId, fitReports]);

  // Single pin (form picker / detail)
  useEffect(() => {
    if (!ready || !mapRef.current) return;
    const { L, map } = mapRef.current;
    if (!pin) {
      if (pinMarkerRef.current) { pinMarkerRef.current.remove(); pinMarkerRef.current = null; }
      return;
    }
    const icon = L.divIcon({
      className: "paPinWrap",
      html: `<span class="paPin paPinDrop" style="color:${pinColor}"><svg width="32" height="39" viewBox="0 0 26 32" aria-hidden="true"><path d="M13 31S2.5 19.6 2.5 11.8a10.5 10.5 0 0 1 21 0C23.5 19.6 13 31 13 31Z" fill="currentColor"/><circle cx="13" cy="11.5" r="4" fill="#F7F5F0"/></svg></span>`,
      iconSize: [32, 39],
      iconAnchor: [16, 37],
    });
    if (!pinMarkerRef.current) {
      pinMarkerRef.current = L.marker([pin.lat, pin.lng], {
        icon,
        draggable: !!onPinMove,
        title: "Report location — drag or click the map to move",
      }).addTo(map);
      pinMarkerRef.current.on("dragend", () => {
        const p = pinMarkerRef.current.getLatLng();
        cbRef.current.onPinMove && cbRef.current.onPinMove({ lat: p.lat, lng: p.lng });
      });
    } else {
      pinMarkerRef.current.setLatLng([pin.lat, pin.lng]);
      pinMarkerRef.current.setIcon(icon);
    }
  }, [ready, pin, pinColor, onPinMove]);

  // User location marker + recenter when it first arrives
  const userKey = userLocation ? `${userLocation.lat.toFixed(5)},${userLocation.lng.toFixed(5)}` : "";
  useEffect(() => {
    if (!ready || !mapRef.current || !userLocation) return;
    const { L, map } = mapRef.current;
    const icon = L.divIcon({
      className: "paPinWrap",
      html: `<span class="paUserDot" aria-hidden="true"></span>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
    if (!userMarkerRef.current) {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon, title: "Your location" }).addTo(map);
    } else {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
    }
    map.flyTo([userLocation.lat, userLocation.lng], Math.max(map.getZoom(), 14), { duration: 0.8 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, userKey]);

  // Recenter when center prop changes (e.g. area picked in the form)
  const centerKey = center ? `${center.lat.toFixed(5)},${center.lng.toFixed(5)}` : "";
  const firstCenter = useRef(true);
  useEffect(() => {
    if (!ready || !mapRef.current || !center) return;
    if (firstCenter.current) { firstCenter.current = false; return; }
    mapRef.current.map.flyTo([center.lat, center.lng], Math.max(mapRef.current.map.getZoom(), 13), { duration: 0.7 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, centerKey]);

  return (
    <div className={`leafletHost ${className}`}>
      <div ref={hostRef} className="leafletCanvas" role="application" aria-label={ariaLabel} />
      {tilesFailed && (
        <p className="mapTilesNote" role="status">
          Map tiles could not load (offline?). Pins and the case list still work — check your connection and reload for the street map.
        </p>
      )}
    </div>
  );
}
