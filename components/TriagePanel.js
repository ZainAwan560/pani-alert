"use client";
import { IconCamera, IconChart, IconCheck, IconCopy, IconShield } from "./icons";
import { LogoMark } from "./Logo";
import { SeverityBadge, sevColor } from "./badges";
import { Meter } from "./ui";

// AI triage result document shown beside the report form.
export default function TriagePanel({ analysis, loading, copied, onCopy }) {
  return (
    <div className="triageCard" aria-live="polite">
      <div className="triageHead">
        <span className="microLabel">Triage report</span>
        {analysis && <span className="modeNote">{analysis.mode === "gemini" ? "Analysed by Google Gemini" : "Demo triage — add GEMINI_API_KEY for live Gemini"}</span>}
      </div>
      {!analysis && !loading && (
        <div className="triageEmpty">
          <LogoMark size={52} />
          <p>Submit a report and the triage document appears here: a severity score, a P1–P4 priority, the estimated water impact, the recommended action, and a share-ready Roman Urdu alert for your mohalla group.</p>
          <ul className="triageChecklist">
            <li><IconCamera size={16} /> Photo read alongside your description</li>
            <li><IconChart size={16} /> Ranked against every other open case</li>
            <li><IconShield size={16} /> Health-risk cases flagged first</li>
          </ul>
        </div>
      )}
      {loading && <div className="triageLoading"><span className="spinner" aria-hidden="true" /><p>Reading your report. Scoring severity, estimating water loss, setting priority…</p></div>}
      {analysis && (
        <div className="triageDoc">
          <div className="triageScoreRow">
            <div>
              <span className="scoreNum" style={{ color: sevColor(analysis.severityScore) }}>{analysis.severityScore}</span>
              <span className="scoreDenom">/ 100 severity</span>
            </div>
            <span className={`priorityTag p-${sevClass(analysis.severityScore)}`}>{analysis.priority}</span>
          </div>
          <Meter score={analysis.severityScore} large />
          <dl className="defList">
            <div><dt>Category</dt><dd>{analysis.category}</dd></div>
            <div><dt>Estimated impact</dt><dd>{analysis.estimatedWaterLoss}</dd></div>
            <div><dt>Assessment</dt><dd>{analysis.summary}</dd></div>
            <div><dt>Recommended action</dt><dd>{analysis.recommendedAction}</dd></div>
          </dl>
          <figure className="urduBlock">
            <figcaption>Roman Urdu alert — ready to share</figcaption>
            <blockquote>{analysis.urduAlert}</blockquote>
            <button type="button" className="btn btnGhost btnSm" onClick={onCopy}>
              {copied ? <><IconCheck size={15} /> Copied</> : <><IconCopy size={15} /> Copy alert</>}
            </button>
          </figure>
          {analysis.note && <p className="modeNote">{analysis.note}</p>}
        </div>
      )}
    </div>

  );
}
