import { MongoClient } from "mongodb";
import { SEED_REPORTS } from "./seed-data.js";

// MongoDB access layer (server-only).
//
// When MONGODB_URI is set, EVERY report shown anywhere in the app — home
// triage queue, map pins, live feed, case detail, dashboard stats — comes
// from MongoDB through the /api/reports routes. Nothing is hardcoded in
// frontend components.
//
// Database: paani_alert · Collection: reports
// - Auto-seed: on the first read of an empty collection, the 10 starter
//   Karachi cases are inserted automatically. Zain never has to insert
//   data by hand. (`npm run seed` resets/repopulates explicitly.)
// - Indexes: id (unique), area, status.
// - The client is cached on globalThis so Vercel serverless invocations
//   reuse one connection pool instead of connecting per request.
// - No credentials in code: MONGODB_URI comes from the environment only.

const globalMongo = globalThis.__paaniMongo ||
  (globalThis.__paaniMongo = { client: null, ready: null });

export function mongoUri() {
  const uri = process.env.MONGODB_URI;
  return uri && uri.trim() ? uri.trim() : null;
}

export function seedReports() {
  return SEED_REPORTS.map((r) => ({ ...r, photo: null, createdAt: null }));
}

export async function reportsCollection() {
  if (!globalMongo.client) {
    globalMongo.client = new MongoClient(mongoUri(), {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 10,
    });
  }
  if (!globalMongo.ready) {
    globalMongo.ready = (async () => {
      const client = await globalMongo.client.connect();
      const col = client.db("paani_alert").collection("reports");
      await Promise.all([
        col.createIndex({ id: 1 }, { unique: true }),
        col.createIndex({ area: 1 }),
        col.createIndex({ status: 1 }),
      ]);
      if ((await col.estimatedDocumentCount()) === 0) {
        await col.insertMany(seedReports(), { ordered: false }).catch((err) => {
          if (err?.code !== 11000) throw err; // ignore seed races
        });
      }
      return col;
    })().catch((err) => {
      globalMongo.ready = null;
      throw err;
    });
  }
  return globalMongo.ready;
}

export function stripMongoId(doc) {
  if (!doc) return null;
  const { _id, ...report } = doc;
  return report;
}
