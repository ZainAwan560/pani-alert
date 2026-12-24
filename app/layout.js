import "leaflet/dist/leaflet.css";
import "./globals.css";
import { Fraunces, Inter } from "next/font/google";
import Shell from "../components/shell";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["500", "600"] });

export const metadata = {
  title: {
    default: "Paani Alert — Karachi water reporting and triage",
    template: "%s | Paani Alert",
  },
  description:
    "Report leakage, no supply, flooding and contaminated water in Karachi with an exact GPS pin. Every report is triaged with Gemini, mapped and tracked until resolved. Har boond ki khabar, har gali tak.",
  keywords: ["Karachi", "water", "KWSC", "leakage", "flooding", "Gemini", "civic tech", "Paani Alert"],
  openGraph: {
    title: "Paani Alert — Karachi water reporting and triage",
    description:
      "Har boond ki khabar, har gali tak. Citizen water reports with exact location, Gemini AI triage, a live city map and a public dashboard.",
    type: "website",
    locale: "en_PK",
    siteName: "Paani Alert",
  },
  twitter: {
    card: "summary",
    title: "Paani Alert — Karachi water reporting and triage",
    description: "Report a leak with a GPS pin. Gemini triages it, the city map shows it, the dashboard tracks it.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
