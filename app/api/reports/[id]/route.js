import { getReport, supportReport, updateReport } from "../../../../lib/store.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUSES = ["Reported", "In Progress", "Resolved"];

export async function GET(_req, { params }) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) return Response.json({ error: "Report not found." }, { status: 404 });
  return Response.json({ report });
}

// PATCH { action: "support" }  -> increment community support
// PATCH { status: "In Progress" | "Resolved" | "Reported" } -> status workflow
export async function PATCH(req, { params }) {
  const { id } = await params;
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (body.action === "support") {
    const report = await supportReport(id);
    if (!report) return Response.json({ error: "Report not found." }, { status: 404 });
    return Response.json({ report });
  }

  if (body.status) {
    if (!STATUSES.includes(body.status)) {
      return Response.json({ error: `Status must be one of: ${STATUSES.join(", ")}.` }, { status: 400 });
    }
    const report = await updateReport(id, { status: body.status });
    if (!report) return Response.json({ error: "Report not found." }, { status: 404 });
    return Response.json({ report });
  }

  return Response.json({ error: 'Send { action: "support" } or { status: "..." }.' }, { status: 400 });
}
