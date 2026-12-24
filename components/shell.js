"use client";
// App shell: language provider + header + footer + mobile bottom nav.
import Header from "./Header";
import Footer from "./Footer";
import BottomNav from "./BottomNav";
import { LanguageProvider } from "./LanguageProvider";

export { COPY, useLang } from "./LanguageProvider";

export default function Shell({ children }) {
  return (
    <LanguageProvider>
      <Header />
      {children}
      <Footer />
      <BottomNav />
    </LanguageProvider>
  );
}
