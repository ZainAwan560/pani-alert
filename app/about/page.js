"use client";
import Link from "next/link";
import { IconArrow, PageHead } from "../../components/ui";

export default function AboutPage() {
  return (
    <main>
      <section className="section pageSection">
        <div className="wrap">
          <PageHead no="05" title="About Paani Alert" urdu="Research aur maqsad">
            Built at CodeStorm Karachi Hack Day 2026 for the Paani Alert — Water &amp; Rain track.
            This page is the research behind the product, and how the product answers it.
          </PageHead>

          <dl className="statRow aboutStats">
            <div><dt>Daily demand</dt><dd>1,200<span> MGD</span></dd></div>
            <div><dt>Actually supplied</dt><dd>~525<span> MGD</span></dd></div>
            <div><dt>Daily deficit</dt><dd className="statAlert">650+<span> MGD</span></dd></div>
            <div><dt>Lost to leakage &amp; theft</dt><dd className="statAlert">30–40<span>%</span></dd></div>
          </dl>

          <div className="aboutGrid">
            <article className="aboutBlock">
              <h2>The problem, in Karachi&rsquo;s own numbers</h2>
              <p>
                Karachi needs roughly <strong>1,200 million gallons a day (MGD)</strong> but receives only
                about <strong>500–550 MGD</strong> — a deficit of more than 650 MGD. Of what is supplied,
                an estimated <strong>30–40%</strong> never reaches a home: it leaks from ageing pipelines,
                is diverted through illegal hydrants, or is lost to broken infrastructure.
              </p>
              <p>
                When a main line bursts, the damage is measured in millions of gallons and flooded roads,
                while the next street buys tanker water at whatever price is demanded. Residents see every
                leak, dry tap and flooded underpass first — but reporting it means phone calls nobody answers,
                and the utility has no prioritised, public queue of what to fix first.
              </p>
              <p>
                That gap — between what citizens see and what the system acts on — is exactly what Paani Alert
                is built to close.
              </p>
            </article>

            <article className="aboutBlock">
              <h2>Sources</h2>
              <ul className="sourceList">
                <li>
                  Karachi demand ~1,200 MGD, supply ~500–550 MGD, 30–40% loss to leakage and theft —
                  The Express Tribune, &ldquo;Tankers cash in on Karachi&rsquo;s thirst&rdquo; (Apr 2025).
                  <a className="inlineLink" href="https://tribune.com.pk/story/2541066/tankers-cash-in-on-karachis-thirst" target="_blank" rel="noreferrer"> Read source</a>
                </li>
                <li>
                  Ageing pipelines, leaks and bursts disrupting supply across Korangi, Landhi, Malir,
                  Gulistan-e-Johar, Gulshan-e-Iqbal, Lyari, Defence and Clifton —
                  The Express Tribune (Apr 2025).
                  <a className="inlineLink" href="https://tribune.com.pk/story/2539426/water-crisis-exacerbated-amid-delays-in-pipeline-repairs?amp=1" target="_blank" rel="noreferrer"> Read source</a>
                </li>
              </ul>
              <h2 className="aboutSubhead">Branding</h2>
              <p>
                The mark is a droplet drawn from two arcs — teal for the water, ink for the city — with a
                signal-orange alert at its centre. The palette is warm paper, ink navy and deep teal, with
                orange rationed to alerts and calls to action. Fraunces carries the headlines; Inter carries
                the interface. No gradients, no decoration for its own sake: a civic tool should look like one.
              </p>
            </article>
          </div>

          <div id="how" className="aboutHow">
            <div className="sectionHead">
              <span className="sectionNo">—</span>
              <div>
                <h2>How it works</h2>
                <p>Three steps between a burst pipe in your gali and a crew that knows exactly where to go first.</p>
              </div>
            </div>
            <ol className="steps">
              <li>
                <span className="stepNo">01</span>
                <h3>Report</h3>
                <p>A citizen files the issue, the area and a photo in about thirty seconds — in Urdu or English, with no account and no helpline queue.</p>
                <Link className="textBtn" href="/report">File a report<IconArrow size={15} /></Link>
              </li>
              <li>
                <span className="stepNo">02</span>
                <h3>Triage</h3>
                <p>Google Gemini reads the photo and the description together, scores severity out of 100, sets a P1–P4 priority, estimates the water at stake and drafts a Roman Urdu alert.</p>
                <Link className="textBtn" href="/map">See the city map<IconArrow size={15} /></Link>
              </li>
              <li>
                <span className="stepNo">03</span>
                <h3>Resolve</h3>
                <p>Cases sit on the map and dashboard in priority order. Neighbours add support, and every case is tracked in public from Reported to In Progress to Resolved.</p>
                <Link className="textBtn" href="/dashboard">Open the dashboard<IconArrow size={15} /></Link>
              </li>
            </ol>
          </div>

          <div className="impactBand">
            <div>
              <p className="microLabel light">Why it matters</p>
              <h3>One leak found a day early is a mohalla&rsquo;s water saved.</h3>
            </div>
            <div>
              <p>The city cannot sensor every pipe — but it already has twenty million people standing next to them. Paani Alert makes each of them a sensor, and makes the queue impossible to ignore.</p>
              <div className="ctaRow impactCta">
                <Link className="btn btnSignal" href="/report">Report an issue<IconArrow size={17} /></Link>
                <Link className="btn btnGhostLight" href="/reports">View live reports</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
