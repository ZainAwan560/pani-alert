import fs from "node:fs/promises";
import path from "node:path";
import { areaByName } from "./constants.js";
import { mongoUri, reportsCollection, seedReports, stripMongoId } from "./mongo.js";

// Report store used by the /api/reports routes.
//  1. MONGODB_URI set  -> MongoDB (production). All data comes from Atlas.
//  2. Not set          -> local JSON file, or in-memory on read-only hosts
//                         (demo fallback so local preview always runs).
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "reports.json");
const globalStore = globalThis.__paaniStore ||
  (globalThis.__paaniStore = { memory: null, memoryMode: false });
let writeQueue = Promise.resolve();

const numericId = (id) => {
  const n = parseInt(String(id).replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
};
const nextId = (reports) =>
  `PA-${reports.reduce((m, r) => Math.max(m, numericId(r.id)), 1042) + 1}`;

function enrich(reports) {
  return reports.map((r) => {
    if (Number.isFinite(r.lat) && Number.isFinite(r.lng)) return r;
    const a = areaByName(r.area);
    return { ...r, lat: a.lat, lng: a.lng };
  });
}

/* ---------- MongoDB mode ---------- */
const mongo = {
  async list() {
    const col = await reportsCollection();
    const docs = await col.find({}).toArray();
    return enrich(docs.map(stripMongoId)).sort((a, b) => numericId(b.id) - numericId(a.id));
  },
  async get(id) {
    const col = await reportsCollection();
    return stripMongoId(await col.findOne({ id }));
  },
  async create(report) {
    const col = await reportsCollection();
    let id = report.id;
    if (!id || (await col.findOne({ id }, { projection: { _id: 1 } }))) {
      id = nextId(await col.find({}, { projection: { id: 1, _id: 0 } }).toArray());
    }
    const created = { ...report, id };
    await col.insertOne({ ...created });
    return created;
  },
  async update(id, patch) {
    const col = await reportsCollection();
    return stripMongoId(await col.findOneAndUpdate({ id }, { $set: patch }, { returnDocument: "after" }));
  },
  async support(id) {
    const col = await reportsCollection();
    return stripMongoId(await col.findOneAndUpdate({ id }, { $inc: { support: 1 } }, { returnDocument: "after" }));
  },
};

/* ---------- JSON / in-memory fallback (no MONGODB_URI) ---------- */
async function readAll() {
  if (globalStore.memoryMode) {
    if (!globalStore.memory) globalStore.memory = seedReports();
    return enrich(globalStore.memory);
  }
  try {
    const parsed = JSON.parse(await fs.readFile(DATA_FILE, "utf8"));
    if (!Array.isArray(parsed)) throw new Error("store is not an array");
    return enrich(parsed);
  } catch (err) {
    if (err.code === "ENOENT" || err instanceof SyntaxError || err.message === "store is not an array") {
      const s = seedReports();
      await writeAll(s);
      return globalStore.memoryMode ? enrich(globalStore.memory) : s;
    }
    console.warn("Paani Alert store: filesystem unavailable, using in-memory store.", err.code || err.message);
    globalStore.memoryMode = true;
    if (!globalStore.memory) globalStore.memory = seedReports();
    return enrich(globalStore.memory);
  }
}

async function writeAll(reports) {
  if (globalStore.memoryMode) { globalStore.memory = reports; return; }
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${DATA_FILE}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(reports, null, 2), "utf8");
    await fs.rename(tmp, DATA_FILE);
  } catch (err) {
    console.warn("Paani Alert store: write failed, switching to in-memory store.", err.code || err.message);
    globalStore.memoryMode = true;
    globalStore.memory = reports;
  }
}

function mutate(fn) {
  const run = writeQueue.then(async () => {
    const reports = await readAll();
    const result = fn(reports);
    await writeAll(reports);
    return result;
  });
  writeQueue = run.catch(() => {});
  return run;
}

/* ---------- Public API ---------- */
export async function listReports() {
  return mongoUri() ? mongo.list() : readAll();
}
export async function getReport(id) {
  if (mongoUri()) return mongo.get(id);
  return (await readAll()).find((r) => r.id === id) || null;
}
export async function createReport(report) {
  if (mongoUri()) return mongo.create(report);
  return mutate((reports) => {
    const id = !report.id || reports.some((r) => r.id === report.id) ? nextId(reports) : report.id;
    const created = { ...report, id };
    reports.unshift(created);
    return created;
  });
}
export async function updateReport(id, patch) {
  if (mongoUri()) return mongo.update(id, patch);
  return mutate((reports) => {
    const i = reports.findIndex((r) => r.id === id);
    if (i === -1) return null;
    reports[i] = { ...reports[i], ...patch };
    return reports[i];
  });
}
export async function supportReport(id) {
  if (mongoUri()) return mongo.support(id);
  return mutate((reports) => {
    const i = reports.findIndex((r) => r.id === id);
    if (i === -1) return null;
    reports[i] = { ...reports[i], support: (reports[i].support || 0) + 1 };
    return reports[i];
  });
}
