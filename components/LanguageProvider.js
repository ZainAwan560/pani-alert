"use client";
import { createContext, useContext, useEffect, useState } from "react";

// EN / Roman-Urdu language state, persisted in localStorage.
const LangContext = createContext({ lang: "en", setLang: () => {} });
export const useLang = () => useContext(LangContext);

export const COPY = {
  en: {
    kicker: "Karachi water reporting and triage",
    heroTitle: "Karachi loses a third of its water before it reaches a tap.",
    heroSub: "Paani Alert turns a 30-second citizen report into a triaged, mapped and tracked case — so the worst leaks, dry mohallas and flooded streets get fixed first, not loudest first.",
    report: "Report an issue", live: "View live reports", toggle: "Roman Urdu",
  },
  ur: {
    kicker: "Karachi paani reporting aur triage",
    heroTitle: "Karachi ka teesra hissa paani nalke tak pohnchne se pehle zaya ho jata hai.",
    heroSub: "Paani Alert aap ki 30-second report ko triage kar ke map par lagata hai aur track karta hai — taake sab se bade leaks, sookhe mohallay aur bhari galiyan pehle theek hon.",
    report: "Masla report karein", live: "Live reports dekhein", toggle: "English",
  },
};

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("en");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("paani-lang");
      if (saved === "ur" || saved === "en") setLangState(saved);
    } catch {}
  }, []);
  const setLang = (next) => {
    setLangState(next);
    try { localStorage.setItem("paani-lang", next); } catch {}
  };
  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}
