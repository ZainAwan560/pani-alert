"use client";
import Link from "next/link";
import { googleMapsUrl } from "../lib/constants";
import { IconArrow, IconExternal, IconPin } from "./icons";
import { StatusBadge, sevColor } from "./badges";
import { Meter, typeOf } from "./ui";

// Case summary card shown beside the map when a pin is selected.
export default function PinCard({ report: r }) {
  return (
    <div className="caseCard caseCardIn" key={r.id}>
      <div className="caseTop">
        <strong>{r.area}</strong>
        <span className="caseScore" style={{ color: sevColor(r.score) }}>{r.score}<small>/100</small></span>
      </div>
      <p className="caseType">{typeOf(r.type).label} · {r.location}</p>
      {r.photo && <img className="modalPhoto" src={r.photo} alt={`Photo of ${typeOf(r.type).label} in ${r.area}`} loading="lazy" />}
      <Meter score={r.score} />
      <p className="caseDesc">{r.description}</p>
      <p className="caseCoords">
        <IconPin size={14} /> {r.lat?.toFixed(5)}, {r.lng?.toFixed(5)}
        {Number.isFinite(r.lat) && (
          <a className="inlineLink" href={googleMapsUrl(r.lat, r.lng)} target="_blank" rel="noreferrer">
            Google Maps <IconExternal size={13} />
          </a>
        )}
      </p>
      <div className="caseMeta">
        <StatusBadge status={r.status} />
        <span>{r.priority}</span>
        <span>{r.time}</span>
      </div>
      <Link className="btn btnGhost btnSm" href={`/reports/${r.id}`}>Open full case<IconArrow size={15} /></Link>
    </div>
  );
}
