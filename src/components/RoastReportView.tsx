import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  Printer,
  RotateCcw,
  Share2,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { EXPERIENCE_OPTIONS, INTENSITY_OPTIONS } from '../shared/constants.ts';
import { PERSONALITY_BY_ID } from '../shared/personalities.ts';
import type { RoastApiMeta, RoastReport } from '../shared/types.ts';
import { downloadReportFile, shareRoastSummary } from '../utils/reportExport.ts';
import { PotatoAvatar } from './PotatoAvatar.tsx';

interface RoastReportViewProps {
  report: RoastReport;
  meta: RoastApiMeta;
  onRoastAnother: () => void;
  onClearAll: () => void;
}

function getScoreTone(score: number): string {
  if (score >= 80) return 'text-[#3C6147]';
  if (score >= 60) return 'text-[#7452A8]';
  return 'text-[#9B4D18]';
}

export function RoastReportView({
  report,
  meta,
  onRoastAnother,
  onClearAll,
}: RoastReportViewProps) {
  const persona = PERSONALITY_BY_ID[meta.personality];
  const intensityLabel =
    INTENSITY_OPTIONS.find((item) => item.id === meta.intensity)?.label ?? meta.intensity;
  const experienceLabel = meta.experienceLevel
    ? EXPERIENCE_OPTIONS.find((item) => item.id === meta.experienceLevel)?.label
    : null;

  // Open the first section by default so the report feels immediately alive.
  const [openIndices, setOpenIndices] = useState<Set<number>>(() => new Set([0]));
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [copiedJustNow, setCopiedJustNow] = useState(false);

  const toggleSection = (index: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const expandAll = () => {
    if (openIndices.size === report.sections.length) {
      setOpenIndices(new Set());
    } else {
      setOpenIndices(new Set(report.sections.map((_, i) => i)));
    }
  };

  const handleShare = async () => {
    const res = await shareRoastSummary(report, meta);
    setShareFeedback(res.message);
    if (res.method === 'clipboard' || res.method === 'native') {
      setCopiedJustNow(true);
      setTimeout(() => setCopiedJustNow(false), 2600);
    }
    setTimeout(() => setShareFeedback(null), 4000);
  };

  const handleDownload = () => {
    downloadReportFile(report, meta);
  };

  const handlePrintPdf = () => {
    // Open all sections for complete PDF print output
    setOpenIndices(new Set(report.sections.map((_, i) => i)));
    setTimeout(() => window.print(), 120);
  };

  const allExpanded = openIndices.size === report.sections.length;

  return (
    <section className="paper-surface min-h-[calc(100vh-4rem)] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Top Action Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-6">
          <button
            type="button"
            onClick={onRoastAnother}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#D8CFC0] bg-[#FFFDF9] px-4 py-2 text-sm font-semibold text-[#29251F] transition-colors hover:border-[#7452A8] hover:text-[#4C356F] whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Roast another resume
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#7452A8] px-4 py-2 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[#4C356F] whitespace-nowrap cursor-pointer"
            >
              {copiedJustNow ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Share2 className="h-4 w-4" aria-hidden="true" />
              )}
              {copiedJustNow ? 'Shared' : 'Share roast'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#D8CFC0] bg-[#FFFDF9] px-4 py-2 text-sm font-semibold text-[#29251F] transition-colors hover:border-[#7452A8] whitespace-nowrap cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download report
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#D8CFC0] bg-[#FFFDF9] px-4 py-2 text-sm font-semibold text-[#29251F] transition-colors hover:border-[#7452A8] whitespace-nowrap cursor-pointer"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Save PDF
            </button>
          </div>
        </div>

        {shareFeedback && (
          <p
            role="status"
            className="no-print mb-5 rounded-xl border border-[#CBD8CE] bg-[#F2F6F3] px-4 py-2.5 text-sm text-[#355940]"
          >
            {shareFeedback}
          </p>
        )}

        {/* A. Official Verdict */}
        <article className="print-break-avoid rounded-3xl border border-[#E5DEC9] bg-[#FFFDF9] p-6 editorial-shadow sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] pb-4 text-xs text-[#827B70]">
            <span>
              Official HR Performance Review · {persona.name} · {intensityLabel}
              {meta.targetRole ? ` · ${meta.targetRole}` : ''}
              {experienceLabel ? ` · ${experienceLabel}` : ''}
            </span>
            <span className="tabular-nums">
              {new Date(meta.generatedAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="text-xs font-semibold text-[#7452A8]">Official verdict</p>
              <h1 className="mt-2 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#29251F] text-balance">
                {report.headline}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#4C356F]">
                &ldquo;{report.openingRoast}&rdquo;
              </p>
            </div>

            <div className="md:col-span-4">
              <div className="flex flex-col items-center rounded-2xl bg-[#EEE7F4] p-5 text-center">
                <PotatoAvatar
                  personalityId={meta.personality}
                  className="h-28 w-28"
                  priority
                />
                <div className="mt-3 flex items-baseline gap-1">
                  <span className={`font-display text-5xl font-bold tabular-nums ${getScoreTone(report.overallScore)}`}>
                    {report.overallScore}
                  </span>
                  <span className="font-display text-lg font-semibold text-[#827B70] tabular-nums">
                    /100
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[#4C356F]">
                  {report.scoreLabel}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs text-[#827B70]">
            {meta.editorialDisclaimer}
          </p>
        </article>

        {/* B. The Reality Check */}
        <section className="print-break-avoid mt-6 rounded-3xl border border-[#E5DEC9] bg-[#FFFDF9] p-6 sm:p-8">
          <p className="text-xs font-semibold text-[#7452A8]">The reality check</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#29251F]">
            Professional assessment
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#4C453D]">
            {report.summary}
          </p>
        </section>

        {/* C & D. Strengths and Red Flags */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="print-break-avoid rounded-3xl border border-[#D4DFD6] bg-[#F3F7F4] p-6 sm:p-7">
            <div className="flex items-center gap-2 text-[#3C6147]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold">What you did right</h2>
            </div>
            <ul className="mt-4 space-y-3">
              {report.strengths.map((item, idx) => (
                <li
                  key={idx}
                  className="text-sm leading-relaxed text-[#29251F]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="print-break-avoid rounded-3xl border border-[#E8C9B2] bg-[#FCF4EC] p-6 sm:p-7">
            <div className="flex items-center gap-2 text-[#9B4D18]">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold">Potato&rsquo;s red flags</h2>
            </div>
            <ul className="mt-4 space-y-3">
              {report.redFlags.map((item, idx) => (
                <li
                  key={idx}
                  className="text-sm leading-relaxed text-[#29251F]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* E. Expandable Section-by-Section Roast */}
        <section className="mt-6 rounded-3xl border border-[#E5DEC9] bg-[#FFFDF9] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#7452A8]">Line by line</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#29251F]">
                Section-by-section roast
              </h2>
            </div>
            <button
              type="button"
              onClick={expandAll}
              className="no-print text-xs font-semibold text-[#7452A8] transition-colors hover:text-[#4C356F] cursor-pointer"
            >
              {allExpanded ? 'Collapse all' : 'Expand all'}
            </button>
          </div>

          <div className="mt-5 divide-y divide-[#ECE5D9] border-t border-b border-[#ECE5D9]">
            {report.sections.map((section, idx) => {
              const isOpen = openIndices.has(idx);
              return (
                <div key={`${section.name}-${idx}`} className="print-break-avoid">
                  <button
                    type="button"
                    onClick={() => toggleSection(idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-[#4C356F] cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <span className="font-display text-sm font-semibold text-[#827B70] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="truncate font-display text-lg font-semibold text-[#29251F]">
                        {section.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`font-display text-base font-bold tabular-nums ${getScoreTone(section.score)}`}>
                        {section.score}/100
                      </span>
                      <ChevronDown
                        className={`no-print h-4.5 w-4.5 text-[#827B70] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="pb-5 pl-0 sm:pl-9"
                      >
                        <div className="space-y-3 rounded-2xl bg-[#F8F5EE] p-4 sm:p-5">
                          <div>
                            <p className="text-xs font-semibold text-[#7452A8]">
                              {persona.shortName}&rsquo;s take
                            </p>
                            <p className="mt-1 text-sm leading-relaxed text-[#29251F]">
                              {section.roast}
                            </p>
                          </div>
                          <div className="border-t border-[#E8E1D5] pt-3">
                            <p className="text-xs font-semibold text-[#9B4D18]">
                              Actual problem
                            </p>
                            <p className="mt-1 text-sm leading-relaxed text-[#4C453D]">
                              {section.reality}
                            </p>
                          </div>
                          <div className="border-t border-[#E8E1D5] pt-3">
                            <p className="text-xs font-semibold text-[#3C6147]">
                              Recommended improvement
                            </p>
                            <p className="mt-1 text-sm leading-relaxed text-[#29251F]">
                              {section.fix}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* F. Resume Glow-Up Plan */}
        <section className="print-break-avoid mt-6 rounded-3xl border border-[#E5DEC9] bg-[#FFFDF9] p-6 sm:p-8">
          <p className="text-xs font-semibold text-[#507C5D]">Action plan</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#29251F]">
            Resume glow-up plan
          </h2>
          <ol className="mt-5 space-y-3.5">
            {report.quickWins.map((win, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3.5 rounded-2xl bg-[#F8F5EE] px-4 py-3.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F2C56D]/60 font-display text-xs font-bold text-[#29251F] tabular-nums">
                  {idx + 1}
                </span>
                <span className="text-sm leading-relaxed text-[#29251F]">{win}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* G. Before vs After Rewrites */}
        {report.rewrites.length > 0 && (
          <section className="mt-6 rounded-3xl border border-[#E5DEC9] bg-[#FFFDF9] p-6 sm:p-8">
            <p className="text-xs font-semibold text-[#7452A8]">Suggested edits</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#29251F]">
              Before vs after
            </h2>
            <p className="mt-1.5 text-sm text-[#5A5349]">
              Bracketed placeholders like [X%] show where to drop your real numbers — we
              never make up achievements for you.
            </p>

            <div className="mt-5 space-y-5">
              {report.rewrites.map((rw, idx) => (
                <div
                  key={idx}
                  className="print-break-avoid rounded-2xl border border-[#ECE5D9] p-4 sm:p-5"
                >
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl bg-[#FCF2EA] p-4">
                      <p className="text-xs font-semibold text-[#9B4D18]">Before</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4C453D]">
                        {rw.before}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#EFF5F0] p-4">
                      <p className="text-xs font-semibold text-[#3C6147]">After</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#29251F]">
                        {rw.after}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#5A5349]">
                    <span className="font-semibold text-[#4C356F]">Why it works:</span>{' '}
                    {rw.why}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* H. Final Words from Potato */}
        <section className="print-break-avoid mt-6 rounded-3xl border border-[#D8CBEA] bg-[#EEE7F4] p-7 text-center sm:p-9">
          <p className="text-xs font-semibold text-[#7452A8]">
            Final words from {persona.name}
          </p>
          <blockquote className="mx-auto mt-3 max-w-2xl font-display text-xl font-bold leading-snug text-[#4C356F] sm:text-2xl text-balance">
            &ldquo;{report.closingLine}&rdquo;
          </blockquote>

          <div className="no-print mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4C356F] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[#3A2857] whitespace-nowrap cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download report
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FFFDF9] px-5 py-2.5 text-sm font-semibold text-[#4C356F] transition-colors hover:bg-[#F8F5EE] whitespace-nowrap cursor-pointer"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Share roast
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-[#5A5349] transition-colors hover:bg-[#FFFDF9]/70 hover:text-[#29251F] whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Clear resume &amp; report
            </button>
          </div>
        </section>
      </div>
    </section>
  );
}
