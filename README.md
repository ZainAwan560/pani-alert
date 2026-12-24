# Paani Alert — Har boond ki khabar, har gali tak

**CodeStorm Karachi Hack Day 2026 · Paani Alert – Water & Rain track**
Organised by Saylani Mass IT Training (SMIT) × Major League Hacking (MLH)

Karachi needs ~**1,200 MGD** of water daily but receives only ~**500–550 MGD** — a deficit of
**650+ MGD** — while **30–40%** of what is supplied is lost to leakage, theft and outdated
infrastructure. Citizens see every burst pipe and dry tap first, but there is no fast, trusted
way to report, prioritise and track these issues.

**Paani Alert** turns every citizen into a sensor: report a water issue in 30 seconds (Urdu or
English, with photo), **Google Gemini AI** triages it instantly — severity score, P1–P4 priority,
estimated water loss, recommended action and a ready-to-share Roman Urdu alert — and the case is
tracked in public from *Reported* to *In Progress* to *Resolved*.

## Pages (multi-page app, real routes)

| Route | Page |
|---|---|
| `/` | Landing — hero, Karachi stats, live triage queue, problem → solution, CTAs |
| `/report` | Report form — grouped area select, **Use my current location** (GPS + reverse geocode), click/drag pin on a real mini-map, photo upload + AI triage document |
| `/map` | **Real street map** (Leaflet + OpenStreetMap) — severity pins at exact coordinates, type/status filters, Near me, selected-case panel |
| `/reports` | Live feed — search, filter by type/status/area, community Support |
| `/reports/[id]` | Individual case page — exact-location mini-map, coordinates, Open in Google Maps, support, status workflow |
| `/dashboard` | City dashboard — KPIs + charts by issue type and most-affected areas |
| `/about` | Research, sources, branding, how it works, impact |

Shared header (active-page nav, EN/Roman-Urdu toggle persisted in localStorage) and footer on
every page.

## Architecture

- **Next.js 15** (App Router, JavaScript) — frontend pages + backend API routes in one codebase
- **React 19**, hand-crafted CSS design system (paper/ink/teal/signal-orange, Fraunces + Inter,
  custom SVG logo and icons, zero emoji, no gradients)
- **Exact location:** every area and report carries real lat/lng. The form captures GPS
  (`navigator.geolocation` + OpenStreetMap Nominatim reverse geocoding, no key) or a click/drag
  pin, auto-selects the nearest area, and the report travels with its coordinates.
- **Real map:** Leaflet + OpenStreetMap tiles (no maps API key), severity-coloured pins with
  popups, filters and a Near-me button. Tile failure degrades gracefully to the case list.
- **Backend:** Next.js API routes backed by **MongoDB** when `MONGODB_URI` is set
  (Atlas free tier; database `paani_alert`, collection `reports`, auto-seeded with 10 starter
  cases, indexes on id/area/status, connection cached for serverless). Reports store photo
  (client-resized JPEG data URL) + exact GPS/pin coordinates. Without `MONGODB_URI` it falls
  back to a local JSON store / in-memory store so the demo always runs. See **DEPLOY.md**.
- **Google Gemini API** (`@google/generative-ai`, `gemini-3.5-flash-lite`, multimodal) via a server-side
  route — the key never reaches the browser. Without a key, a smart deterministic demo triage
  (type + severity + keywords) runs instead and is clearly labelled in the UI.

### API endpoints

| Method | Endpoint | What it does |
|---|---|---|
| `GET` | `/api/reports` | All reports (seed data on first run) |
| `POST` | `/api/reports` | Create a report (validated; 201 + created report; 400 + field errors) |
| `GET` | `/api/reports/[id]` | One report (404 if missing) |
| `PATCH` | `/api/reports/[id]` | `{action:"support"}` increments support, or `{status:"In Progress"}` runs the status workflow |
| `POST` | `/api/analyze` | Gemini triage (photo + text) with demo fallback; 400 on missing type/area |

## Run it

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production:

```bash
npm run build
npm start
```

## Enable live Gemini AI (optional, 1 minute)

1. Get a free key: https://aistudio.google.com/apikey
2. Copy `.env.example` to `.env.local`
3. Set `GEMINI_API_KEY=your_key_here`
4. Restart `npm run dev`

Without a key the app runs in **demo triage mode** — every feature still works. The UI always
labels which mode produced the analysis. Never commit `.env.local`.

## 2-minute demo script (pitch flow)

1. **(0:00) Hook:** "Karachi ko 1,200 MGD chahiye, milta hai sirf ~525. 30–40% leakage mein zaya. Paani Alert har gali ko sensor banata hai."
2. **(0:20) Report page:** Leakage select karein → **Use my current location** dabayein (GPS pin girta hai, area khud select hota hai) → pin drag kar ke exact jagah → description + photo → Submit.
3. **(0:50) AI triage:** Severity score, P1 priority, water-loss estimate, Urdu alert. "Ye analysis Gemini ne photo dekh kar kiya."
4. **(1:10) Case page:** "View your case" — status Reported se In Progress kar ke dikhayein.
5. **(1:30) Map + feed:** Nayi report ka pin asal street map par exact jagah par, feed mein sab se upar. Case page se Google Maps khol kar dikhayein.
6. **(1:45) Dashboard:** KPI aur charts update hue. Filter kar ke sab se mutasir ilaqa dikhayein.
7. **(1:55) Close:** "Har boond ki khabar, har gali tak. Shukriya!"

## QA checklist (tested 25 Dec 2026, production build, final polish)

- [x] Exact location: areas + seed reports carry real lat/lng; `GET /api/reports` returns coordinates for all 10 seeds
- [x] `POST /api/reports` with lat/lng — 201, coordinates persisted and returned by next GET
- [x] `POST /api/reports` with invalid lat (999) — 400 with field error
- [x] Real Leaflet/OpenStreetMap map on /map + form mini-map + case mini-map (tiles need internet; offline fallback note + case list remain)
- [x] GPS button, reverse geocode, pin drag/click, nearest-area auto-select implemented with denied-permission handling (browser permission flow itself needs a real device to verify)

- [x] `npm run build` — zero errors, all 7 pages + 3 API routes compile
- [x] `GET /`, `/report`, `/map`, `/reports`, `/reports/PA-1042`, `/dashboard`, `/about` — all HTTP 200
- [x] `GET /api/reports` — 200, 10 seed reports
- [x] `POST /api/reports` valid — 201, new case `PA-1043`, appears in next GET (count 11)
- [x] `POST /api/reports` invalid — 400 with per-field errors
- [x] `GET /api/reports/PA-1043` — 200; `GET /api/reports/PA-9999` — 404
- [x] `PATCH {action:"support"}` — support 1 → 2
- [x] `PATCH {status:"In Progress"}` — status updated; invalid status — 400
- [x] `POST /api/analyze` demo fallback — 200, severity 98, P1 — Critical, Urdu alert generated
- [x] `POST /api/analyze` empty body — 400
- [x] Homepage HTML scanned — zero emoji; nav links to all pages present
- [x] Test report removed afterwards; store reseeds cleanly on next start

## Roadmap

- Real KWSC integration + officer dashboard with assignment & SLA timers
- Officer mobile app with turn-by-turn navigation to case coordinates
- WhatsApp/SMS Urdu alerts to affected streets
- Tanker price reporting to fight the tanker mafia
- Urdu voice-note reporting for low-literacy users
- Predictive leak detection from report clustering
- Photo storage on object storage (S3/Cloudinary) instead of data URLs at scale

## Project structure (Next.js + JavaScript, no TypeScript)

```
app/            Pages only — compose components, fetch via hooks
  page.js  report/  map/  reports/  reports/[id]/  dashboard/  about/
  api/          API routes: reports, reports/[id], analyze (Gemini)
components/     Header, Footer, BottomNav, Logo, icons, badges,
                ReportCard, ReportForm, TriagePanel, MapView, PinCard,
                FilterBar, EmptyState, Skeleton, StatCard, shell, ui
hooks/          useReports — loads live data from /api/reports
lib/            mongo.js (Atlas connection + auto-seed), store.js,
                triage.js (Gemini + demo fallback), constants.js
                (areas/types), seed-data.js (server-only starter cases)
scripts/        seed.mjs — `npm run seed` resets/populates MongoDB
```

All report data comes from MongoDB when `MONGODB_URI` is set; seed data
lives only in `lib/seed-data.js` (server-side) and is inserted into MongoDB
automatically on first read — frontend components contain no report data.

## Sources

- Karachi demand ~1,200 MGD, supply ~500–550 MGD, 30–40% loss: https://tribune.com.pk/story/2541066/tankers-cash-in-on-karachis-thirst
- Aging pipelines, leaks/bursts across Korangi, Landhi, Malir, Gulistan-e-Johar, Gulshan-e-Iqbal, Lyari, Defence, Clifton: https://tribune.com.pk/story/2539426/water-crisis-exacerbated-amid-delays-in-pipeline-repairs?amp=1
