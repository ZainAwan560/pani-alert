"use client";
// Shared UI primitives. Icons live in ./icons, logo in ./Logo,
// badges in ./badges, loading skeleton in ./Skeleton — re-exported here
// so older imports keep working; new code imports components directly.
import { useEffect, useRef, useState } from "react";
import { AREAS, TYPES } from "../lib/constants";
import { sevColor } from "./badges";

export * from "./icons";
export * from "./Logo";
export * from "./badges";
export * from "./Skeleton";

export const typeOf = (id) => TYPES.find((t) => t.id === id) || TYPES[0];
export const areaPos = (name) => AREAS.find((a) => a.name === name) || { x: 50, y: 50 };

export function PageHead({ no, title, urdu, children }) {
  return (
    <div className="sectionHead pageHead">
      <span className="sectionNo">{no}</span>
      <div>
        <h1 className="pageTitle">{title}{urdu && <span className="pageTitleUrdu">{urdu}</span>}</h1>
        {children && <p>{children}</p>}
      </div>
    </div>
  );
}

// Scroll-reveal wrapper: fades/slides content in once it enters the viewport.
export function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal${shown ? " revealIn" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

// Animated number counter (respects reduced motion via CSS-independent check).
export function Counter({ value, suffix = "", prefix = "", duration = 900 }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || started.current) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") { setDisplay(value); started.current = true; return; }
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting || started.current) return;
      started.current = true;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setDisplay(Math.round(value * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [value, duration]);
  return <span ref={ref}>{prefix}{display.toLocaleString()}{suffix}</span>;
}

// Severity meter that animates its width on mount / value change.
export function Meter({ score, large = false }) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setW(score));
    return () => cancelAnimationFrame(id);
  }, [score]);
  return (
    <span className={`meter${large ? " meterLg" : ""}`} aria-hidden="true">
      <span style={{ width: `${w}%`, background: sevColor(score) }} />
    </span>
  );
}
