"use client";
import Link from "next/link";
import { IconArrow, IconCheck, IconUsers, TYPE_ICONS } from "./icons";
import { StatusBadge, sevColor } from "./badges";
import { Meter, typeOf } from "./ui";

// One report row in the live feed. Data comes from MongoDB via the API;
// this component only renders it.
export function ReportCard({ report: r, supported, onSupport }) {
  const TIcon = TYPE_ICONS[r.type];
  return (
    <article className="feedRow" role="listitem">
      <div className="feedCase">
        {r.photo
          ? <img className="feedThumb" src={r.photo} alt={`Photo of ${typeOf(r.type).label} in ${r.area}`} loading="lazy" />
          : <span className="feedIcon"><TIcon size={18} /></span>}
        <span>
          <strong>{typeOf(r.type).label}</strong>
          <small>{r.id} · {r.time} · {r.reporter}</small>
        </span>
      </div>
      <div className="feedWhere">
        <strong>{r.area}</strong>
        <small>{r.location}</small>
        <p className="feedDesc">{r.description}</p>
      </div>
      <div><StatusBadge status={r.status} /></div>
      <div className="num feedScore" style={{ color: sevColor(r.score) }}>{r.score}<small>/100</small></div>
      <div className="num">
        <button className={`supportBtn${supported ? " done" : ""}`} disabled={supported} onClick={() => onSupport(r.id)}
          aria-label={supported ? "You supported this case" : "Support this case"}>
          {supported ? <IconCheck size={15} /> : <IconUsers size={15} />}{r.support}
        </button>
      </div>
      <div className="feedOpen">
        <Link className="textBtn" href={`/reports/${r.id}`}>Open<IconArrow size={15} /></Link>
      </div>
    </article>
  );
}

// Compact live-case card used on the home page triage queue.
export function LiveCaseCard({ report: r }) {
  const TIcon = TYPE_ICONS[r.type];
  return (
    <Link className="liveCard" href={`/reports/${r.id}`}>
      {r.photo
        ? <img className="liveThumb" src={r.photo} alt="" loading="lazy" />
        : <span className="liveIcon"><TIcon size={20} /></span>}
      <span className="liveMain">
        <span className="liveArea">{r.area}</span>
        <span className="liveMeta">{typeOf(r.type).label} · {r.time} · {r.status}</span>
        <Meter score={r.score} />
      </span>
      <span className="liveScore" style={{ color: sevColor(r.score) }}>{r.score}<small>/100</small></span>
    </Link>
  );
}
