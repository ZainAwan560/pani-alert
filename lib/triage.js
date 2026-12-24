import { GoogleGenerativeAI } from "@google/generative-ai";

export const TYPE_LABELS = {
  leakage: "Pipeline leakage / burst",
  no_supply: "No water supply",
  flooding: "Flooding / rain water",
  contaminated: "Contaminated water",
  illegal: "Illegal hydrant / tanker theft",
};

const TYPE_BASE = {
  leakage: { score: 68, loss: "≈ 18,000–35,000 litres/day", action: "Dispatch KWSC repair crew, isolate the valve section, and issue a street-level boil-water advisory until pressure normalises." },
  no_supply: { score: 62, loss: "Supply gap for affected households", action: "Check valve/pumping schedule for the zone, publish the next supply window, and arrange a subsidised tanker if outage exceeds 24 hours." },
  flooding: { score: 74, loss: "Storm-water loss + road damage risk", action: "Clear blocked drains, deploy dewatering pump, barricade submerged road section, and alert nearby residents in Urdu." },
  contaminated: { score: 82, loss: "Health risk — do not drink", action: "Issue immediate do-not-drink advisory, collect water sample for lab testing, and flush the line before restoring supply." },
  illegal: { score: 58, loss: "≈ 10,000–25,000 litres/day diverted", action: "Verify hydrant licence, document tanker plates, and escalate to KWSC anti-theft cell with photo evidence." },
};

export function priorityFor(score) {
  return score >= 85 ? "P1 — Critical" : score >= 68 ? "P2 — High" : score >= 45 ? "P3 — Medium" : "P4 — Low";
}

export function demoAnalyze({ type, severity, description = "", area = "Karachi" }) {
  const base = TYPE_BASE[type] || TYPE_BASE.leakage;
  const sevBoost = { low: -18, medium: 0, high: 14, critical: 26 }[severity] ?? 0;
  const text = String(description).toLowerCase();
  let keywordBoost = 0;
  if (/(burst|phat|flood|doob|sewage|ganda|badboo|bachay|school|hospital|2 din|3 din|week|hafta)/.test(text)) keywordBoost += 10;
  if (/(road|main|sarak|traffic)/.test(text)) keywordBoost += 5;
  const severityScore = Math.max(8, Math.min(98, base.score + sevBoost + keywordBoost));
  const priority = priorityFor(severityScore);
  const label = TYPE_LABELS[type] || "Water issue";
  return {
    mode: "demo",
    category: label,
    severityScore,
    priority,
    estimatedWaterLoss: base.loss,
    recommendedAction: base.action,
    urduAlert: `Paani Alert: ${area} mein ${label.toLowerCase()} ki report mili hai. Priority: ${priority}. Baraye meharbani ehtiyaat karein, paani ubal kar istemal karein, aur mazeed maloomat ke liye Paani Alert par report dekhein.`,
    summary: `${label} reported in ${area}. Triage score ${severityScore}/100 (${priority}) based on issue type, reported severity and description keywords. Estimated impact: ${base.loss}.`,
  };
}

async function geminiAnalyze(body) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });
  const prompt = `You are Paani Alert, an AI triage system for Karachi water & rain complaints (KWSC context).
Analyse this citizen report${body.imageBase64 ? " and the attached photo" : ""} and reply with ONLY valid JSON (no markdown fences) with exactly these keys:
{"category": string, "severityScore": number 0-100, "priority": "P1 — Critical"|"P2 — High"|"P3 — Medium"|"P4 — Low", "estimatedWaterLoss": string, "recommendedAction": string, "urduAlert": string (Roman Urdu public alert, max 45 words), "summary": string (max 40 words)}
Report: issue type = ${TYPE_LABELS[body.type] || body.type}; area = ${body.area}; exact location = ${body.location || "not given"}; citizen severity = ${body.severity}; description = "${String(body.description || "").slice(0, 600)}".
Be realistic about Karachi: tanker prices, KWSC response, boil-water advisories, drain clearing.`;
  const parts = [{ text: prompt }];
  if (body.imageBase64 && body.imageMimeType) {
    parts.push({ inlineData: { data: body.imageBase64, mimeType: body.imageMimeType } });
  }
  const result = await model.generateContent(parts);
  const raw = result.response.text().replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(raw);
  const severityScore = Math.max(0, Math.min(100, Number(parsed.severityScore) || 50));
  return {
    mode: "gemini",
    category: String(parsed.category || TYPE_LABELS[body.type] || "Water issue"),
    severityScore,
    priority: parsed.priority || priorityFor(severityScore),
    estimatedWaterLoss: String(parsed.estimatedWaterLoss || ""),
    recommendedAction: String(parsed.recommendedAction || ""),
    urduAlert: String(parsed.urduAlert || ""),
    summary: String(parsed.summary || ""),
  };
}

export async function analyzeReport(body) {
  if (process.env.GEMINI_API_KEY) {
    try {
      return await geminiAnalyze(body);
    } catch (err) {
      console.error("Gemini failed, falling back to demo:", err?.message);
      return { ...demoAnalyze(body), note: "Gemini API unavailable — demo triage used." };
    }
  }
  return demoAnalyze(body);
}
