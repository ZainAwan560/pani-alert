# Paani Alert — Devpost submission (copy-paste ready)

**Tagline:** Har boond ki khabar, har gali tak. — Karachi's water crisis, reported by Karachi, triaged by Gemini AI.

## Inspiration

Karachi needs ~1,200 MGD of water every day but gets only ~500–550 MGD. Of that, 30–40% is lost to leakage, theft and crumbling pipelines. Every Karachiite has seen a burst main flooding a road while the next street buys a Rs. 6,000 tanker — but reporting it means phone calls nobody answers. We asked: what if every citizen was a sensor, and AI did the triage that an understaffed utility cannot?

## What it does

Paani Alert is a multi-page civic platform. Any citizen reports a water issue in 30 seconds — pipeline leakage, no supply, flooding/rain water, contaminated water, or illegal hydrant/tanker theft — across 16 Karachi areas, in English or Roman Urdu, with a photo. Google Gemini AI instantly triages the report: it reads the description *and the photo*, then returns a severity score (0–100), P1–P4 priority, estimated water loss, a recommended action, and a ready-to-share Roman Urdu public alert. Every case gets its own page, appears on a severity heat map of Karachi and a searchable live feed with community support, and feeds a city dashboard (KPIs, charts by issue type and most-affected areas, resolution rate). Cases are tracked in public through a status workflow: Reported → In Progress → Resolved.

## How we built it

Next.js 15 (App Router, JavaScript) full-stack, proper multi-page routing: `/` landing, `/report`, `/map`, `/reports`, `/reports/[id]`, `/dashboard`, `/about` — shared header/footer with active-page nav and a persisted EN/Roman-Urdu toggle. The backend is Next.js API routes (`GET/POST /api/reports`, `GET/PATCH /api/reports/[id]` for support and status, `POST /api/analyze`) over a server-side JSON store that auto-seeds and persists across reloads, so every page sees the same live data. Gemini (`gemini-3.5-flash-lite`, multimodal) runs server-side with a structured-JSON prompt; the key never reaches the browser. A smart deterministic demo fallback (issue type + severity + keyword analysis) keeps the product 100% working without a key or internet, clearly labelled in the UI. The design system is hand-crafted CSS — warm paper, ink navy, deep teal, signal orange, Fraunces + Inter, custom SVG logo and icons, zero emoji — because a civic tool should look like one.

## Challenges we ran into

- Making AI output reliable: forcing Gemini into strict structured JSON and validating/clamping values server-side.
- Demo-proofing: hackathon Wi-Fi and missing API keys kill demos, so the fallback triage engine had to feel genuinely smart, not fake.
- Designing for real Karachi users: Roman Urdu copy, tanker-mafia context, boil-water advisories, and area names people actually recognise.
- Keeping one source of truth across seven pages: a real backend store instead of per-page local state.

## Accomplishments that we're proud of

- A complete, polished multi-page product — landing, report flow, AI triage, map, live feed, case pages with status workflow, dashboard, research-backed About page. No placeholder buttons, no lorem ipsum, no single-page scroll.
- Gemini multimodal analysis that turns a photo of a burst pipe into a prioritised, Urdu-alert-ready action item.
- Bilingual by design, because Karachi speaks Roman Urdu.
- Research-backed problem framing with real Karachi water statistics and cited sources.

## What we learned

AI triage is only useful if the output is structured, localised and actionable — a severity score plus an Urdu alert beats a paragraph of English. And resilience (offline fallback) is a feature, not an afterthought, when your users' infrastructure is the problem you're solving.

## What's next for Paani Alert

KWSC officer dashboard with assignment and SLA timers, Google Maps + GPS plotting, WhatsApp/SMS Urdu alerts to affected streets, tanker price reporting, Urdu voice-note reporting, predictive leak detection from report clustering, and a Postgres backend for city-scale deployment.

## Built with

Next.js, React, JavaScript, CSS, Google Gemini API, Node.js
