# Paani Alert — Brand Guide

*Har boond ki khabar, har gali tak.*
(Every drop's news, to every street.)

Paani Alert is a civic-tech product for Karachi: citizens report water problems,
every report is triaged and mapped, and cases are tracked in public until
resolved. The brand should feel like a serious public service that a resident
trusts with a complaint — closer to a utility or a newsroom than to a startup
landing page.

## Logo

**The mark** is a geometric droplet drawn from two arcs that meet at the apex:
the left arc in deep teal (the water), the right arc in ink navy (the city).
Inside the droplet, in negative space, sits a signal mark — a vertical bar and
dot in signal orange: the alert. One shape says both halves of the name:
*paani* and *alert*.

- Files: `public/logo.svg` (primary, transparent), `app/icon.svg` (favicon,
  ink tile version).
- **Wordmark:** "Paani" in extra-bold, "Alert" in light weight, tight
  letter-spacing, set on one line next to the mark. The weight contrast does
  the work — no colour tricks in the wordmark itself.
- **Monochrome:** the mark works in a single colour (ink on paper, or paper
  on ink) with the signal dot kept orange wherever colour is available.
- Clear space: keep at least the height of the signal dot empty around the
  lockup. Minimum size: 24 px for the mark alone.
- Don't: add gradients, outlines, drop shadows, rotate the droplet, or place
  the lockup on photography or busy colour.

## Colour

One restrained palette. Flat colour only — no gradients, no glass effects.

| Role | Name | Hex | Used for |
|---|---|---|---|
| Text / dark ground | Ink navy | `#0B1F2A` | Headlines, body text, dark sections, footer |
| Background | Warm paper | `#F7F5F0` | Page background — warm, printed, civic |
| Primary | Deep teal | `#0E6B7A` | Links, icons, active states, chart bars |
| Accent | Signal orange | `#E4572E` | Alerts, critical severity, the main call to action — sparingly |
| Success | Green | `#1E7A4C` | Resolved status, low severity |
| Hairlines | Warm grey | `#E3DED2` | Borders and rules on paper |

Signal orange is rationed: if everything is orange, nothing is an alert. It
appears on the report button, critical markers, and the dot in the logo —
almost nowhere else.

## Typography

- **Display — Fraunces** (serif, medium weight, tight tracking): headlines and
  section titles. The editorial serif gives the product a newspaper's
  authority; Karachi's water crisis is reported, literally.
- **Interface — Inter**: body text, forms, tables, labels. Tabular numbers
  wherever figures appear (stats, scores, dashboard) so columns align.
- **Micro-labels:** 11–12 px, bold, uppercase, wide tracking — used for
  kickers, table headers and section numbers (01 Report, 02 Map, 03 Live
  reports, 04 Dashboard, 05 How it works).
- Headlines are left-aligned and specific: *"Karachi loses a third of its
  water before it reaches a tap."* Never centred, never vague.

## Layout principles

- Hairline rules instead of boxes everywhere; whitespace does the grouping.
- Data presented like data: table rows for the feed, a stat row divided by
  rules, bar charts with labelled axes, a triage *document* rather than a
  glowing AI card.
- Icons are a single drawn set (24 px grid, 1.8 px stroke): droplet, pin,
  camera, chart, shield. No emoji anywhere in the interface.
- Corners are modest (7–14 px), shadows are faint and functional.
- Motion is 150 ms fades and hovers. Nothing bounces.

## Voice

Plain, specific, bilingual where it helps. English for structure, Roman Urdu
for the moments a resident actually speaks ("Masla kya hai?", the share-ready
alert). Numbers over adjectives; no hype words — never "revolutionary",
"seamless" or "cutting-edge". The product earns trust by sounding like it
already works for the city.

**Say:** "650+ MGD daily deficit." · "Select a marker to inspect the case."
**Don't say:** "AI-powered smart water revolution."

## Explaining it to judges (30 seconds)

"The logo is a droplet made of two arcs — teal for the water, ink for the
city — with an orange alert mark in the negative space. The palette is a
civic one: warm paper, ink navy, deep teal, and signal orange used only
where something is genuinely critical. Fraunces headlines give it a
newspaper's authority, Inter keeps the data legible, and the whole interface
is built on hairlines and tables rather than decoration — because a resident
reporting a burst pipe needs a public service, not a landing page."
