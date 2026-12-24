import Link from "next/link";
import { LogoMark, Wordmark } from "./Logo";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footerGrid">
        <div className="footerBrand">
          <Link className="brand" href="/"><LogoMark size={36} dark /><Wordmark dark /></Link>
          <p>Har boond ki khabar, har gali tak.</p>
          <p className="footerSmall">Citizen water reporting and triage for Karachi.</p>
        </div>
        <nav aria-label="Product">
          <h4>Product</h4>
          <Link href="/report">Report an issue</Link>
          <Link href="/map">City map</Link>
          <Link href="/reports">Live reports</Link>
          <Link href="/dashboard">Dashboard</Link>
        </nav>
        <nav aria-label="Project">
          <h4>Project</h4>
          <Link href="/about">About &amp; research</Link>
          <Link href="/about#how">How it works</Link>
          <Link href="/">Home</Link>
        </nav>
        <div>
          <h4>Built at</h4>
          <p>CodeStorm Karachi Hack Day 2026<br />Saylani Mass IT Training (SMIT) × MLH<br />Paani Alert — Water &amp; Rain track</p>
          <p className="footerSmall">Triage powered by Google Gemini.</p>
        </div>
      </div>
      <div className="wrap footerBase">
        <span>Paani Alert — a hackathon prototype. Demonstration data; not an official KWSC channel.</span>
        <span>Karachi, Sindh</span>
      </div>
    </footer>
  );
}
