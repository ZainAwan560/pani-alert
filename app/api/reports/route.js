import { AREAS, TYPES, areaByName } from "../../../lib/constants.js";
import { listReports, createReport } from "../../../lib/store.js";
import { analyzeReport, priorityFor } from "../../../lib/triage.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TYPE_IDS = TYPES.map((t) => t.id);
const AREA_NAMES = AREAS.map((a) => a.name);
const SEVERITIES = ["low", "medium", "high", "critical"];

export async function GET() {
  const reports = await listReports();
  return Response.json({ reports, count: reports.length });
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const errors = {};
  if (!TYPE_IDS.includes(body.type)) errors.type = "Choose a valid issue type.";
  if (!AREA_NAMES.includes(body.area)) errors.area = "Choose a valid Karachi area.";
  if (!body.location || String(body.location).trim().length < 3) errors.location = "Exact location is required (gali, block, landmark).";
  if (!body.description || String(body.description).trim().length < 10) errors.description = "Description is required (at least 10 characters).";
  if (body.severity && !SEVERITIES.includes(body.severity)) errors.severity = "Severity must be low, medium, high or critical.";
  const hasLat = body.lat !== undefined && body.lat !== null && body.lat !== "";
  const hasLng = body.lng !== undefined && body.lng !== null && body.lng !== "";
  if (hasLat !== hasLng) errors.coordinates = "Send both lat and lng, or neither.";
  if (hasLat && hasLng) {
    const lat = Number(body.lat), lng = Number(body.lng);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) errors.lat = "lat must be a number between -90 and 90.";
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) errors.lng = "lng must be a number between -180 and 180.";
  }
  // Photo: optional data URL (client resizes to max ~800px JPEG before send).
  // Validate type + size server-side; ~1.5M base64 chars ≈ 1.1 MB binary.
  let photo = null;
  if (body.photo !== undefined && body.photo !== null && body.photo !== "") {
    if (typeof body.photo !== "string" || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(body.photo)) {
      errors.photo = "Photo must be a JPEG, PNG or WebP image.";
    } else if (body.photo.length > 1_500_000) {
      errors.photo = "Photo is too large — please use a smaller image (max about 1 MB after resize).";
    } else {
      photo = body.photo;
    }
  }
  if (Object.keys(errors).length) {
    return Response.json({ error: "Validation failed.", errors }, { status: 400 });
  }

  const severity = body.severity || "medium";
  // Use the analysis the client already ran (so the photo is analysed once);
  // otherwise triage here on the server.
  let ai = body.ai && typeof body.ai === "object" ? body.ai : null;
  if (!ai || typeof ai.severityScore !== "number") {
    ai = await analyzeReport({ ...body, severity });
  }
  const score = Math.max(0, Math.min(100, Math.round(ai.severityScore)));

  const areaCentre = areaByName(body.area);
  const report = await createReport({
    type: body.type,
    area: body.area,
    lat: hasLat ? Number(body.lat) : areaCentre.lat,
    lng: hasLng ? Number(body.lng) : areaCentre.lng,
    location: String(body.location).trim().slice(0, 160),
    severity,
    status: "Reported",
    support: 1,
    time: "Just now",
    createdAt: new Date().toISOString(),
    description: String(body.description).trim().slice(0, 800),
    score,
    priority: ai.priority || priorityFor(score),
    loss: ai.estimatedWaterLoss || "",
    reporter: String(body.name || "").trim().slice(0, 60) || "Anonymous citizen",
    photo,
    ai,
  });

  return Response.json({ report }, { status: 201 });
}
