"use client";
import Link from "next/link";
import { COPY, useLang } from "../components/shell";
import { Counter, IconArrow, Reveal } from "../components/ui";
import { LiveCaseCard } from "../components/ReportCard";
import { useReports, reportStats } from "../hooks/useReports";

export default function Home() {
  const { lang } = useLang();
  const c = COPY[lang];
  const { reports, loading } = useReports();
  const stats = reportStats(reports);
  const topCritical = [...reports].sort((a, b) => b.score - a.score).slice(0, 3);

  return (
    <main id="top">
      <section className="hero">
        <div className="wrap heroGrid">
          <div className="heroCopy">
            <p className="microLabel"><span className="ruleMark" />{c.kicker}</p>
            <h1>{c.heroTitle}</h1>
            <p className="heroSub">{c.heroSub}</p>
            <div className="ctaRow">
              <Link className="btn btnSignal" href="/report">{c.report}<IconArrow size={17} /></Link>
              <Link className="btn btnGhost" href="/reports">{c.live}</Link>
            </div>
            <p className="heroNote">Har boond ki khabar, har gali tak. Reports are triaged with Google Gemini and tracked from <em>Reported</em> to <em>Resolved</em>.</p>
          </div>

          <aside className="livePanel" aria-label="Sab se serious live cases">
            <div className="livePanelHead">
              <div>
                <h2 className="livePanelTitle">Abhi sab se serious cases</h2>
                <p className="livePanelSub">Most urgent live cases in Karachi — tap any case to open it. Score = kitna serious hai (100 mein se).</p>
              </div>
              <span className="liveTag"><span className="liveDot" />Live</span>
            </div>
            <div className="liveCards">
              {loading && <p className="liveLoading">Live cases load ho rahe hain…</p>}
              {!loading && topCritical.map((r) => <LiveCaseCard key={r.id} report={r} />)}
            </div>
            <div className="liveFoot">
              <span><strong>{stats.total}</strong> total reports</span>
              <span className="liveFootAlert"><strong>{stats.critical}</strong> critical abhi</span>
              <span><strong>{stats.rate}%</strong> resolved</span>
              <Link className="textBtn" href="/reports">Saari reports dekhein<IconArrow size={15} /></Link>
            </div>
          </aside>
        </div>

        <div className="wrap">
          <dl className="statRow">
            <div><dt>Daily demand</dt><dd><Counter value={1200} /><span> MGD</span></dd></div>
            <div><dt>Actually supplied</dt><dd>~<Counter value={525} /><span> MGD</span></dd></div>
            <div><dt>Daily deficit</dt><dd className="statAlert"><Counter value={650} suffix="+" /><span> MGD</span></dd></div>
            <div><dt>Lost to leakage &amp; theft</dt><dd className="statAlert"><Counter value={30} />–<Counter value={40} /><span>%</span></dd></div>
          </dl>
          <p className="sourceNote">Supply meets roughly 44% of demand. Figures reported by The Express Tribune, citing KWSC/KWSB estimates — full sources on the <Link className="inlineLink" href="/about">About page</Link>.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sectionHead">
            <span className="sectionNo">01</span>
            <div>
              <h2>The problem</h2>
              <p>Karachi&rsquo;s pipelines leak, its pumps stop, and its mohallas queue for tankers — while the people who see every burst pipe first have no fast way to be heard. Paani Alert closes that loop.</p>
            </div>
          </div>
          <Reveal><ol className="steps">
            <li>
              <span className="stepNo">01</span>
              <h3>Report</h3>
              <p>A citizen files the issue, the area and a photo in about thirty seconds — in Urdu or English, with no account and no helpline queue.</p>
              <Link className="textBtn" href="/report">File a report<IconArrow size={15} /></Link>
            </li>
            <li>
              <span className="stepNo">02</span>
              <h3>Triage</h3>
              <p>Gemini reads the photo and the description together, scores severity out of 100, sets a P1–P4 priority, estimates the water at stake and drafts a Roman Urdu alert.</p>
              <Link className="textBtn" href="/map">See the city map<IconArrow size={15} /></Link>
            </li>
            <li>
              <span className="stepNo">03</span>
              <h3>Resolve</h3>
              <p>Cases sit on the map and dashboard in priority order. Neighbours add support, and every case is tracked in public from Reported to In Progress to Resolved.</p>
              <Link className="textBtn" href="/dashboard">Open the dashboard<IconArrow size={15} /></Link>
            </li>
          </ol></Reveal>

          <Reveal delay={80}><div className="impactBand">
            <div>
              <p className="microLabel light">Why it matters</p>
              <h3>One leak found a day early is a mohalla&rsquo;s water saved.</h3>
            </div>
            <div>
              <p>Between 30 and 40 percent of Karachi&rsquo;s supply is lost to leakage and theft before it reaches a home. The city cannot sensor every pipe — but it already has twenty million people standing next to them.</p>
              <div className="ctaRow impactCta">
                <Link className="btn btnSignal" href="/report">{c.report}<IconArrow size={17} /></Link>
                <Link className="btn btnGhostLight" href="/about">Read the research</Link>
              </div>
            </div>
          </div></Reveal>
        </div>
      </section>
    </main>
  );
}
