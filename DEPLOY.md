# Deploying Paani Alert — MongoDB Atlas + GitHub + Vercel

Paani Alert is a Next.js app with a live backend. Production setup:

- **Database:** MongoDB Atlas (free M0 cluster) — reports, photos and exact
  locations persist permanently.
- **AI:** Google Gemini (`gemini-3.5-flash-lite`) via `GEMINI_API_KEY`.
- **Hosting:** Vercel (free tier is enough).

You need exactly **two secret values**, both set as environment variables —
never committed to GitHub:

| Variable | What it is | Where it comes from |
|---|---|---|
| `GEMINI_API_KEY` | Gemini AI key | https://aistudio.google.com/apikey |
| `MONGODB_URI` | Atlas connection string | https://cloud.mongodb.com (step 1 below) |

Without either value the app still runs (demo triage + local/in-memory
store), but for the real deployment set both.

---

## 1. MongoDB Atlas — free database (5 minutes)

1. Go to **https://cloud.mongodb.com** and sign up / sign in (Google login works).
2. **Create a project** (e.g. `Paani Alert`), then **Build a Database** →
   choose the **M0 FREE** cluster → provider/region: AWS, closest region
   (e.g. Mumbai `ap-south-1`) → **Create Deployment**.
3. **Database Access** (left sidebar) → **Add New Database User**:
   - Authentication: **Password**
   - Username: e.g. `paani_user`
   - Password: generate one and **save it somewhere safe** (you will paste it
     into the connection string; avoid special characters like `@ : / ? #`
     or URL-encode them).
   - Database user privileges: **Read and write to any database**.
4. **Network Access** (left sidebar) → **Add IP Address** →
   **Allow Access from Anywhere** (`0.0.0.0/0`) → Confirm.
   (Vercel functions have no fixed IP, so this is required. The database is
   still protected by the username + password.)
5. Back to **Database** → your cluster → **Connect** → **Drivers** →
   copy the connection string. It looks like:
   ```
   mongodb+srv://paani_user:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
   Replace `<password>` with the password from step 3. That full string is
   your **`MONGODB_URI`**.
6. You do **not** need to create the database, collection, or any data by
   hand. Nobody has to insert data into MongoDB manually: on the first API
   read of an empty collection the app **auto-seeds** database `paani_alert`,
   collection `reports`, indexes on `id`/`area`/`status`, and the 10 starter
   Karachi cases. From then on, every page (home queue, map, feed, detail,
   dashboard) reads live from MongoDB.
7. Optional explicit reset: with `MONGODB_URI` in `.env.local`, run
   `npm run seed` to wipe `reports` and re-insert the 10 starter cases.

## 2. Gemini API key (2 minutes, free)

1. Open **https://aistudio.google.com/apikey**
2. Sign in with a Google account → **Create API key** → copy it.
   That is your **`GEMINI_API_KEY`**.

## 3. Run locally first (optional but recommended)

```bash
cp .env.example .env.local
# edit .env.local: paste GEMINI_API_KEY and MONGODB_URI
npm install
npm run dev        # http://localhost:3000
```

File a test report with a photo + "Use my current location", then check
Atlas → **Browse Collections** → `paani_alert.reports`: your report (with
photo and coordinates) should be there. Reload the site — it stays.

## 4. GitHub repository

```bash
git init
git add .
git commit -m "Paani Alert — CodeStorm Karachi"
git branch -M main
git remote add origin https://github.com/<your-username>/paani-alert.git
git push -u origin main
```

`.gitignore` already excludes `node_modules/`, `.next/`, `.env.local` and the
local data file, so no secrets or junk get pushed. Double-check with
`git status` before the first push: `.env.local` must **not** be listed.

## 5. Vercel deployment

1. Go to **https://vercel.com** → sign in with GitHub → **Add New → Project**.
2. Import the `paani-alert` repository. Framework preset: **Next.js**
   (auto-detected), root directory `./`, no build settings to change.
3. Before clicking Deploy, open **Environment Variables** and add both:
   - `GEMINI_API_KEY` = your Gemini key
   - `MONGODB_URI` = your Atlas connection string
   (Apply to **Production + Preview**.)
4. Click **Deploy**. In about a minute you get a public URL like
   `https://paani-alert.vercel.app` — that is the link for Devpost.
5. Every future `git push` redeploys automatically. If you add/change an
   env var later, redeploy (Deployments → ⋯ → Redeploy) for it to apply.

### How storage behaves
- `MONGODB_URI` set → all reports live in Atlas permanently. This is the
  production mode.
- `MONGODB_URI` not set → JSON file locally / in-memory on Vercel
  (demo only; re-seeds on cold start). Useful for a quick preview, not for
  the real submission.

## 6. Verify the live URL (checklist)

- [ ] Live URL opens on mobile; bottom navigation works (Home/Report/Map/Reports/Dashboard)
- [ ] Home shows live cases clearly; stats row readable, nothing cut off
- [ ] `/report`: "Use my current location" asks permission, pin lands, area auto-selects
- [ ] Attach a photo, submit — triage result shows (says Gemini, not demo)
- [ ] New case appears on `/map` (real street map), `/reports` (with photo thumbnail) and `/dashboard`
- [ ] Open the case: photo, coordinates and "Open in Google Maps" all work
- [ ] Support + status change save; reload the page — changes are still there
- [ ] Atlas → Browse Collections shows the new report in `paani_alert.reports`
- [ ] No API key or MongoDB password anywhere in the GitHub repo
- [ ] Devpost: paste DEVPOST.md, add live URL + GitHub repo link

## Troubleshooting

- **Reports page errors / 500 on Vercel:** almost always Atlas Network Access
  missing `0.0.0.0/0`, or the `<password>` placeholder was not replaced in
  `MONGODB_URI`. Fix, then redeploy.
- **Triage says "demo":** `GEMINI_API_KEY` missing on Vercel or added after
  the last deploy — add it and redeploy.
- **Photo rejected:** photos are resized in the browser to max 800px JPEG;
  the server rejects non-images and anything over ~1 MB after resize.
