"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { IconArrow, IconCheck, IconCopy, IconExternal, IconPin, IconUsers, TYPE_ICONS } from "../../../components/icons";
import { SeverityBadge, StatusBadge, sevColor } from "../../../components/badges";
import { Skeleton } from "../../../components/Skeleton";
import { Meter, typeOf } from "../../../components/ui";
import { googleMapsUrl } from "../../../lib/constants";
import MapView from "../../../components/MapView";
import { useReports } from "../../../hooks/useReports";

const STATUSES = ["Reported", "In Progress", "Resolved"];

export default function ReportDetailPage() {
  const { id } = useParams();
  const { reports, loading, supported, support, setStatus } = useReports();
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const report = reports.find((r) => r.id === id);

  useEffect(() => {
    if (report) document.title = `${report.id} — ${typeOf(report.type).label}, ${report.area} | Paani Alert`;
  }, [report]);

  if (loading) {
    return (
      <main><section className="section pageSection"><div className="wrap"><Skeleton text="Loading case…" /></div></section></main>
    );
  }

  if (!report) {
    return (
      <main>
        <section className="section pageSection">
          <div className="wrap">
            <div className="feedEmpty detailEmpty">
              <strong>Case {id} nahi mila.</strong>
              <p>Ye report mojood nahi hai, ya link ghalat hai.</p>
              <div className="successActions centerActions">
                <Link className="btn btnInk btnSm" href="/reports">All live reports</Link>
                <Link className="btn btnGhost btnSm" href="/report">Report an issue</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const TIcon = TYPE_ICONS[report.type];
  const done = supported.includes(report.id);

  async function changeStatus(status) {
    const ok = await setStatus(report.id, status);
    setStatusMsg(ok ? `Status updated: ${status}. Dashboard aur feed bhi update ho gaye.` : "Status save nahi ho saka — API check karein.");
  }

  async function copyAlert() {
    try {
      await navigator.clipboard.writeText(report.ai.urduAlert);
      setCopied(true);
    } catch { setCopied(false); }
  }

  return (
    <main>
      <section className="section pageSection">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/reports">Live reports</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{report.id}</span>
          </nav>

          <div className="detailGrid">
            <article className="detailMain">
              <p className="microLabel"><span className="ruleMark" />Case {report.id} · {report.time}</p>
              <h1 className="detailTitle">{typeOf(report.type).label}</h1>
              <p className="modalWhere"><IconPin size={16} /> {report.area} — {report.location}</p>
              <p className="detailDesc">{report.description}</p>
              {report.photo && <img className="modalPhoto" src={report.photo} alt="Photo attached to this report" />}

              <dl className="defList">
                <div><dt>Status</dt><dd><StatusBadge status={report.status} /></dd></div>
                <div><dt>Priority</dt><dd>{report.priority} · {report.score}/100 severity</dd></div>
                <div><dt>Estimated impact</dt><dd>{report.loss}</dd></div>
                <div><dt>Reported by</dt><dd>{report.reporter}</dd></div>
                <div><dt>Community support</dt><dd>{report.support} citizens</dd></div>
              </dl>

              {Number.isFinite(report.lat) && Number.isFinite(report.lng) && (
                <div className="detailLocation">
                  <div className="detailLocationHead">
                    <p className="microLabel"><IconPin size={14} /> Exact location</p>
                    <a className="btn btnGhost btnSm" href={googleMapsUrl(report.lat, report.lng)} target="_blank" rel="noreferrer">
                      Open in Google Maps <IconExternal size={14} />
                    </a>
                  </div>
                  <MapView
                    className="leafletMapSm"
                    pin={{ lat: report.lat, lng: report.lng }}
                    pinColor={sevColor(report.score)}
                    center={{ lat: report.lat, lng: report.lng }}
                    zoom={15}
                    ariaLabel={`Map showing the exact location of case ${report.id}`}
                  />
                  <p className="coordsNote">
                    Coordinates: {report.lat.toFixed(5)}, {report.lng.toFixed(5)} — repair team inhi
                    coordinates par exact jagah tak pohnch sakti hai.
                  </p>
                </div>
              )}

              {report.ai && (
                <figure className="urduBlock">
                  <figcaption>Roman Urdu alert</figcaption>
                  <blockquote>{report.ai.urduAlert}</blockquote>
                  <p className="modeNote">Recommended action: {report.ai.recommendedAction}</p>
                  <button type="button" className="btn btnGhost btnSm" onClick={copyAlert}>
                    {copied ? <><IconCheck size={15} /> Copied</> : <><IconCopy size={15} /> Copy alert</>}
                  </button>
                </figure>
              )}
            </article>

            <aside className="detailSide">
              <div className="triageCard detailCard">
                <div className="triageHead">
                  <span className="microLabel">Severity</span>
                  <span className="feedIcon"><TIcon size={18} /></span>
                </div>
                <div className="triageScoreRow">
                  <div>
                    <span className="scoreNum" style={{ color: sevColor(report.score) }}>{report.score}</span>
                    <span className="scoreDenom">/ 100</span>
                  </div>
                  <SeverityBadge score={report.score} priority={report.priority} />
                </div>
                <Meter score={report.score} large />

                <button className="btn btnInk btnBlock" disabled={done} onClick={() => support(report.id)}>
                  {done
                    ? <><IconCheck size={16} /> You supported this case</>
                    : <><IconUsers size={16} /> Support this case ({report.support})</>}
                </button>

                <div className="statusWorkflow">
                  <p className="microLabel">Status workflow</p>
                  <p className="modeNote">Demo admin action — officer side se status badlein, har page par foran update hoga.</p>
                  <div className="segmented statusSeg" role="radiogroup" aria-label="Case status">
                    {STATUSES.map((s) => (
                      <button key={s} type="button" role="radio" aria-checked={report.status === s}
                        className={report.status === s ? "seg active" : "seg"}
                        onClick={() => changeStatus(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                  {statusMsg && <p className="modeNote statusMsg" role="status">{statusMsg}</p>}
                </div>

                <div className="detailLinks">
                  <Link className="textBtn" href="/map">See on city map<IconArrow size={15} /></Link>
                  <Link className="textBtn" href="/reports">Back to live reports<IconArrow size={15} /></Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
