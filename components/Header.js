"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark, Wordmark } from "./Logo";
import { COPY, useLang } from "./LanguageProvider";

const NAV = [
  { href: "/report", label: "Report" },
  { href: "/map", label: "Map" },
  { href: "/reports", label: "Live reports" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/about", label: "About" },
];

export default function Header() {
  const pathname = usePathname();
  const { lang, setLang } = useLang();
  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);
  return (
    <header className="topbar">
      <Link className="brand" href="/" aria-label="Paani Alert home">
        <LogoMark size={32} /><Wordmark />
      </Link>
      <nav className="mainNav" aria-label="Primary">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={isActive(n.href) ? "navActive" : undefined}
            aria-current={isActive(n.href) ? "page" : undefined}>
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="topActions">
        <button className="langToggle" onClick={() => setLang(lang === "en" ? "ur" : "en")}
          aria-label="Switch language">{COPY[lang].toggle}</button>
        <Link className="btn btnSignal btnSm" href="/report">Report an issue</Link>
      </div>
    </header>
  );
}

