"use client";
import { PageHead } from "../../components/ui";
import ReportForm from "../../components/ReportForm";

export default function ReportPage() {
  return (
    <main>
      <section className="section pageSection">
        <div className="wrap">
          <PageHead no="01" title="Report an issue" urdu="Masla report karein">
            Thirty seconds, no account. Add a photo and your exact location — Gemini reads the
            picture as well as your words, and the report is saved to the live backend.
          </PageHead>
          <ReportForm />
        </div>
      </section>
    </main>
  );
}
