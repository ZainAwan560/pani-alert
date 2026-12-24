import { analyzeReport } from "../../../lib/triage.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!body.type || !body.area) {
    return Response.json({ error: "type and area are required." }, { status: 400 });
  }
  return Response.json(await analyzeReport(body));
}
