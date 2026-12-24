// Seed / reset the Paani Alert MongoDB database with the 10 starter
// Karachi cases. Usage:
//   npm run seed
// Reads MONGODB_URI from the environment, or from .env.local if present.
// NOTE: the app also auto-seeds on first API read when the collection is
// empty, so running this is optional — it exists for explicit resets.
// WARNING: this deletes existing reports in paani_alert.reports first.
import fs from "node:fs";
import path from "node:path";
import { MongoClient } from "mongodb";
import { SEED_REPORTS } from "../lib/seed-data.js";

function loadEnvLocal() {
  const file = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

loadEnvLocal();
const uri = process.env.MONGODB_URI?.trim();
if (!uri) {
  console.error("MONGODB_URI is not set. Add it to .env.local (see .env.example / DEPLOY.md), then run: npm run seed");
  process.exit(1);
}

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
try {
  await client.connect();
  const col = client.db("paani_alert").collection("reports");
  await Promise.all([
    col.createIndex({ id: 1 }, { unique: true }),
    col.createIndex({ area: 1 }),
    col.createIndex({ status: 1 }),
  ]);
  const docs = SEED_REPORTS.map((r) => ({ ...r, photo: null, createdAt: null }));
  const deleted = await col.deleteMany({});
  const inserted = await col.insertMany(docs);
  console.log(`Seeded paani_alert.reports: removed ${deleted.deletedCount}, inserted ${inserted.insertedCount} starter Karachi cases.`);
} finally {
  await client.close();
}
