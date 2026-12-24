"use client";
import { useState } from "react";
import Link from "next/link";
import { AREAS, TYPES, areaByName, nearestArea } from "../lib/constants";
import MapView from "./MapView";
import { IconArrow, IconCamera, IconCheck, IconLocate, IconPin, TYPE_ICONS } from "./icons";
import { typeOf } from "./ui";
import TriagePanel from "./TriagePanel";

const SEVERITIES = [
  { id: "low", label: "Low", urdu: "Chota masla" },
  { id: "medium", label: "Medium", urdu: "Takleef hai" },
  { id: "high", label: "High", urdu: "Bohat takleef" },
  { id: "critical", label: "Critical", urdu: "Emergency" },
];
const EMPTY = { type: "leakage", area: "Gulshan-e-Iqbal", location: "", severity: "high", description: "", name: "", phone: "" };

export default function ReportForm() {
  const [form, setForm] = useState(EMPTY);
  const [photo, setPhoto] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [created, setCreated] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [copied, setCopied] = useState(false);
  const startArea = areaByName(EMPTY.area);
  const [coords, setCoords] = useState({ lat: startArea.lat, lng: startArea.lng });
  const [pinSource, setPinSource] = useState("area"); // area | gps | pin
  const [geoState, setGeoState] = useState("idle"); // idle | locating | done | denied | error
  const [geoMsg, setGeoMsg] = useState("");
  const [accuracy, setAccuracy] = useState(null);
  const [mapCentre, setMapCentre] = useState(null);

  function applyCoords(lat, lng, source) {
    const near = nearestArea(lat, lng);
    setCoords({ lat, lng });
    setPinSource(source);
    setForm((f) => ({ ...f, area: near.area.name }));
    return near;
  }

  function onAreaChange(name) {
    const a = areaByName(name);
    setForm((f) => ({ ...f, area: name }));
    setCoords({ lat: a.lat, lng: a.lng });
    setPinSource("area");
    setMapCentre({ lat: a.lat, lng: a.lng });
  }

  async function reverseGeocode(lat, lng) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16`,
        { headers: { Accept: "application/json" } }
      );
      if (!res.ok) return null;
      const data = await res.json();
      const a = data.address || {};
      const parts = [a.road, a.neighbourhood || a.suburb, a.city_district].filter(Boolean);
      return parts.length ? parts.join(", ") : (data.display_name || "").split(",").slice(0, 3).join(",");
    } catch {
      return null;
    }
  }

  function useMyLocation() {
    if (!("geolocation" in navigator)) {
      setGeoState("error");
      setGeoMsg("Is browser mein location available nahi hai. Map par pin laga kar jagah select karein.");
      return;
    }
    setGeoState("locating");
    setGeoMsg("Location dhoond rahe hain… browser permission allow karein.");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng, accuracy: acc } = pos.coords;
        const near = applyCoords(lat, lng, "gps");
        setAccuracy(acc ? Math.round(acc) : null);
        setMapCentre({ lat, lng });
        setGeoState("done");
        setGeoMsg(`Location mil gayi — sab se qareeb area ${near.area.name} (${near.km.toFixed(1)} km). Pin drag kar ke exact jagah theek kar sakte hain.`);
        const place = await reverseGeocode(lat, lng);
        if (place) setForm((f) => ({ ...f, location: f.location.trim() ? f.location : place }));
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGeoState("denied");
          setGeoMsg("Location permission nahi mili. Koi baat nahi — neeche map par click kar ke ya pin drag kar ke exact jagah select karein, area khud select ho jayega.");
        } else {
          setGeoState("error");
          setGeoMsg("Location nahi mil saki. Map par pin laga kar jagah select karein.");
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  }

  function onPinMove({ lat, lng }) {
    applyCoords(lat, lng, "pin");
    setGeoMsg("");
  }

  function onPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFieldErrors((p) => ({ ...p, photo: "Sirf image file lagayein (JPG ya PNG)." }));
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setFieldErrors((p) => ({ ...p, photo: "Photo 12MB se choti rakhein." }));
      return;
    }
    setFieldErrors((p) => ({ ...p, photo: undefined }));
    // Resize/compress client-side (max 800px, JPEG) so the photo can be
    // stored with the report in MongoDB and uploaded fast on mobile data.
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 800 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        setPhoto({ dataUrl, base64: dataUrl.split(",")[1], mime: "image/jpeg", name: file.name });
      };
      img.onerror = () => setFieldErrors((p) => ({ ...p, photo: "Photo parhi nahi ja saki — doosri photo try karein." }));
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function validate() {
    const errs = {};
    if (form.location.trim().length < 3) errs.location = "Exact location likhein — gali, block ya landmark.";
    if (form.description.trim().length < 10) errs.description = "Thodi tafseel likhein (kam az kam 10 characters) — kya ho raha hai, kab se?";
    if (form.phone && !/^[0-9+\-\s]{7,15}$/.test(form.phone.trim())) errs.phone = "Phone number sahi format mein likhein, ya khali chor dein.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    if (!validate()) {
      setError("Kuch fields reh gaye hain — neeche laal nishan wali jagah check karein.");
      return;
    }
    setError(""); setLoading(true); setAnalysis(null); setCreated(null); setCopied(false);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, lat: coords.lat, lng: coords.lng, imageBase64: photo?.base64, imageMimeType: photo?.mime }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setAnalysis(data);

      const saveRes = await fetch("/api/reports", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, lat: coords.lat, lng: coords.lng, photo: photo?.dataUrl || null, ai: data }),
      });
      const saved = await saveRes.json();
      if (!saveRes.ok) throw new Error(saved.error || "Report save nahi ho saki");
      setCreated(saved.report);
    } catch (err) {
      setError("Report submit nahi ho saki — dobara try karein. " + err.message);
    } finally { setLoading(false); }
  }

  function resetForm() {
    setForm(EMPTY); setPhoto(null); setAnalysis(null); setCreated(null);
    const a = areaByName(EMPTY.area);
    setCoords({ lat: a.lat, lng: a.lng }); setPinSource("area");
    setGeoState("idle"); setGeoMsg(""); setAccuracy(null); setMapCentre({ lat: a.lat, lng: a.lng });
    setError(""); setFieldErrors({}); setCopied(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function copyAlert() {
    try {
      await navigator.clipboard.writeText(analysis.urduAlert);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="reportGrid">
      <form className="formCard" onSubmit={submit} noValidate>
        <fieldset>
          <legend>Issue type <span>Masla kya hai?</span></legend>
          <div className="typeList" role="radiogroup" aria-label="Issue type">
            {TYPES.map((t) => {
              const TIcon = TYPE_ICONS[t.id];
              const active = form.type === t.id;
              return (
                <button type="button" key={t.id} role="radio" aria-checked={active}
                  className={`typeRow${active ? " active" : ""}`}
                  onClick={() => setForm({ ...form, type: t.id })}>
                  <span className="typeIcon"><TIcon size={19} /></span>
                  <span className="typeText"><strong>{t.label}</strong><small>{t.urdu}</small></span>
                  <span className="radioDot" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="fieldRow">
          <div className="field">
            <label htmlFor="area">Area <span>Ilaqa</span></label>
            <select id="area" value={form.area} onChange={(e) => onAreaChange(e.target.value)}>
              {[...new Set(AREAS.map((a) => a.zone))].map((zone) => (
                <optgroup key={zone} label={zone}>
                  {AREAS.filter((a) => a.zone === zone).map((a) => <option key={a.name}>{a.name}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="location">Exact location <span>Gali, block, landmark</span></label>
            <input id="location" placeholder="Block 13-D, near Civic Centre" value={form.location}
              aria-invalid={!!fieldErrors.location} aria-describedby={fieldErrors.location ? "location-err" : undefined}
              onChange={(e) => setForm({ ...form, location: e.target.value })} />
            {fieldErrors.location && <p className="fieldError" id="location-err">{fieldErrors.location}</p>}
          </div>
        </div>

                      <div className="field locationField">
          <label>Exact pin location <span>Map par jagah lagayein</span></label>
          <div className="locationActions">
            <button type="button" className="btn btnInk btnSm" onClick={useMyLocation} disabled={geoState === "locating"}>
              <IconLocate size={16} /> {geoState === "locating" ? "Location dhoond rahe hain…" : "Use my current location"}
            </button>
            <span className="coordsNote">
              <IconPin size={14} /> {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
              {pinSource === "gps" && accuracy ? ` · GPS ±${accuracy}m` : pinSource === "pin" ? " · pin se select" : " · area centre"}
            </span>
          </div>
          {geoMsg && <p className={`geoMsg geo-${geoState}`} role="status">{geoMsg}</p>}
          <MapView
            className="leafletMapMini"
            pin={coords}
            onPinMove={onPinMove}
            center={mapCentre}
            zoom={13}
            ariaLabel="Pick the exact report location on the map"
          />
          <p className="locationHint">Map par click karein ya pin drag karein — area khud sab se qareeb wala select ho jayega, aur report inhi coordinates ke saath jayegi taake team exact jagah par pohnch sakay.</p>
        </div>

        <fieldset>
          <legend>Severity <span>Kitna serious hai?</span></legend>
          <div className="segmented" role="radiogroup" aria-label="Severity">
            {SEVERITIES.map((s) => (
              <button type="button" key={s.id} role="radio" aria-checked={form.severity === s.id}
                className={form.severity === s.id ? `seg active seg-${s.id}` : "seg"}
                onClick={() => setForm({ ...form, severity: s.id })}>
                {s.label}<small>{s.urdu}</small>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="field">
          <label htmlFor="desc">Description <span>Tafseel</span></label>
          <textarea id="desc" rows="3" placeholder="Kya ho raha hai? Kab se? Kitne gharon ko masla hai?" value={form.description}
            aria-invalid={!!fieldErrors.description} aria-describedby={fieldErrors.description ? "desc-err" : undefined}
            onChange={(e) => setForm({ ...form, description: e.target.value })} />
          {fieldErrors.description && <p className="fieldError" id="desc-err">{fieldErrors.description}</p>}
        </div>

        <div className="field">
          <label htmlFor="photo">Photo <span>Optional — helps AI judge severity</span></label>
          <label className={`dropzone${photo ? " hasPhoto" : ""}`} htmlFor="photo">
            {photo ? (
              <><img src={photo.dataUrl} alt="Uploaded issue" /><span className="dzText"><strong>{photo.name}</strong><small>Photo attached. Click to replace.</small></span></>
            ) : (
              <><span className="dzIcon"><IconCamera size={22} /></span><span className="dzText"><strong>Add a photo of the issue</strong><small>Photo report ke saath save hogi — khud choti kar ke bheji jayegi</small></span></>
            )}
          </label>
          <input id="photo" className="visuallyHidden" type="file" accept="image/*" onChange={onPhoto} />
          {fieldErrors.photo && <p className="fieldError">{fieldErrors.photo}</p>}
        </div>

        <div className="fieldRow">
          <div className="field">
            <label htmlFor="name">Your name <span>Optional</span></label>
            <input id="name" placeholder="Naam" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone <span>Optional</span></label>
            <input id="phone" inputMode="tel" placeholder="03xx-xxxxxxx" value={form.phone}
              aria-invalid={!!fieldErrors.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            {fieldErrors.phone && <p className="fieldError">{fieldErrors.phone}</p>}
          </div>
        </div>

        {error && <p className="formError" role="alert">{error}</p>}
        {created && (
          <div className="formSuccess" role="status">
            <strong><IconCheck size={16} /> Report filed — case {created.id}</strong>
            <p>{typeOf(created.type).label} in {created.area} is now live on the map, feed and dashboard.</p>
            <div className="successActions">
              <Link className="btn btnInk btnSm" href={`/reports/${created.id}`}>View your case<IconArrow size={15} /></Link>
              <Link className="btn btnGhost btnSm" href="/map">See it on the map</Link>
              <button type="button" className="btn btnGhost btnSm" onClick={resetForm}>Report another</button>
            </div>
          </div>
        )}
        <button className="btn btnInk btnBlock" disabled={loading}>
          {loading ? "Analysing report…" : <>Submit report for triage<IconArrow size={17} /></>}
        </button>
        <p className="formFinePrint">Your report appears on the map and feed immediately. Name and phone are never required.</p>
      </form>

      <TriagePanel analysis={analysis} loading={loading} copied={copied} onCopy={copyAlert} />
    </div>
  );
}
