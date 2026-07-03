import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, ChevronUp, FolderSearch, Sparkles } from "lucide-react";

import { getFormMeta } from "../lib/db";
import type { ReportIndexRecord } from "../lib/types";

const TIER3_LIMIT = 320;
const PAGE_SIZE = 50;

type ReportsListProps = {
  reports: ReportIndexRecord[];
  onOpenReport: (report: ReportIndexRecord) => void;
  buildReportHref: (report: ReportIndexRecord) => string;
};

export default function ReportsList({ reports, onOpenReport, buildReportHref }: ReportsListProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [reports]);

  if (reports.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
        <FolderSearch className="mx-auto h-10 w-10 text-slate-400" />
        <h3 className="mt-5 font-heading text-2xl font-bold text-slate-950">No reports match the current filters</h3>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">
          Try widening the search, clearing the company filter, or removing the tier 3/PDF-only constraints.
        </p>
      </div>
    );
  }

  const visibleReports = reports.slice(0, visibleCount);
  const remainingCount = reports.length - visibleReports.length;

  return (
    <div className="space-y-4">
      {visibleReports.map((report) => (
        <ReportCard
          key={`${report.form_slug}:${report.page_id ?? report.report_id}`}
          report={report}
          onOpenReport={onOpenReport}
          buildReportHref={buildReportHref}
        />
      ))}
      {remainingCount > 0 && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-900 hover:text-slate-950"
          >
            <ChevronDown className="h-4 w-4" />
            <span>Load more ({remainingCount.toLocaleString()} remaining)</span>
          </button>
        </div>
      )}
    </div>
  );
}

const SEVERITY_DOT: Record<string, string> = {
  R: "bg-red-500",
  Y: "bg-amber-400",
  G: "bg-emerald-500",
};

const SEVERITY_LABEL: Record<string, string> = {
  R: "High importance",
  Y: "Medium importance",
  G: "Informational",
};

function ReportCard({
  report,
  onOpenReport,
  buildReportHref,
}: {
  report: ReportIndexRecord;
  onOpenReport: (report: ReportIndexRecord) => void;
  buildReportHref: (report: ReportIndexRecord) => string;
}) {
  const meta = getFormMeta(report.form_slug, report.form_type);
  const pageId = report.page_id ?? report.report_id;
  const tier3 = report.tier3_professional_analysis;
  const tier3IsTruncated = tier3 != null && tier3.length > TIER3_LIMIT;
  const [tier3Expanded, setTier3Expanded] = useState(false);

  const severityKey = report.severity_indicator ?? "";
  const severityDotClass = SEVERITY_DOT[severityKey];

  return (
    <article className="group rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-900 hover:shadow-lg">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-4">
          {/* Badge row */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]"
              style={{ backgroundColor: `${meta.accent}14`, color: meta.accent }}
            >
              {report.form_type}
            </span>
            <span className="rounded-full border border-slate-200 px-3 py-1 font-mono text-[11px] text-slate-500">
              {pageId}
            </span>
            {tier3 && (
              <span className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
                Tier 3
              </span>
            )}
            {report.pdf_path && (
              <span className="rounded-full border border-slate-200 px-3 py-1 text-[11px] text-slate-500">
                PDF linked
              </span>
            )}
          </div>

          {/* Company + severity dot + Hebrew title */}
          <div>
            <div className="flex items-center gap-2.5">
              {severityDotClass && (
                <span
                  className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${severityDotClass}`}
                  title={SEVERITY_LABEL[severityKey]}
                />
              )}
              <h3 className="font-heading text-2xl font-bold text-slate-950">{report.company}</h3>
            </div>
            {report.title && (
              <p className="mt-2 text-base font-medium leading-7 text-slate-700" dir="rtl" lang="he">
                {report.title}
              </p>
            )}
          </div>

          {/* Summary box with T1 / T2 labels */}
          <div className="rounded-[1.5rem] bg-slate-50 p-4 space-y-3">
            <div>
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Tier 1</div>
              <p className="text-sm font-semibold leading-7 text-slate-900" dir="rtl" lang="he">
                {report.tier1_one_liner ?? "No tier 1 summary available."}
              </p>
            </div>
            {report.summary_text && (
              <div>
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Tier 2</div>
                <p className="text-sm leading-7 text-slate-600" dir="rtl" lang="he">
                  {truncate(report.summary_text, 260)}
                </p>
              </div>
            )}
          </div>

          {/* Tier 3 amber block */}
          {tier3 && (
            <div className="rounded-[1.5rem] border border-amber-200 bg-amber-50/70 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
                <Sparkles className="h-3.5 w-3.5" />
                Analysis
              </div>
              <p className="text-sm leading-7 text-amber-950" dir="rtl" lang="he">
                {tier3Expanded ? tier3 : truncate(tier3, TIER3_LIMIT)}
              </p>
              {tier3IsTruncated && (
                <button
                  onClick={() => setTier3Expanded((v) => !v)}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-900"
                >
                  {tier3Expanded ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" />
                      Show less
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" />
                      Show more
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex min-w-[210px] flex-col items-start gap-4 lg:items-end">
          <div className="text-sm text-slate-500">
            <div className="font-mono text-slate-900">{report.date_display ?? "Unknown date"}</div>
            <div className="mt-1">{report.writer ?? "Unknown writer"}</div>
          </div>

          <a
            href={buildReportHref(report)}
            onClick={(e) => { e.preventDefault(); onOpenReport(report); }}
            className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <span>Open report</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </article>
  );
}

function truncate(value: string, maxLength: number): string {
  if (value.length <= maxLength) {
    return value;
  }
  return `${value.slice(0, maxLength).trimEnd()}…`;
}
