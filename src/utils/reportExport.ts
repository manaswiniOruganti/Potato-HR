import { INTENSITY_OPTIONS } from '../shared/constants.ts';
import { PERSONALITY_BY_ID } from '../shared/personalities.ts';
import type { RoastApiMeta, RoastReport } from '../shared/types.ts';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getIntensityLabel(id: RoastApiMeta['intensity']): string {
  return INTENSITY_OPTIONS.find((item) => item.id === id)?.label || id;
}

/**
 * Generates a self-contained, XSS-safe, print-ready HTML document so users can
 * save their Potato HR roast report as a clean PDF via the browser print dialog
 * or download it directly as an HTML report.
 * Never includes the original uploaded resume text.
 */
export function buildPrintableReportHtml(report: RoastReport, meta: RoastApiMeta): string {
  const persona = PERSONALITY_BY_ID[meta.personality];
  const intensityLabel = getIntensityLabel(meta.intensity);
  const dateLabel = new Date(meta.generatedAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const sectionsHtml = report.sections
    .map(
      (section) => `
      <div class="section-card">
        <div class="section-head">
          <h3>${escapeHtml(section.name)}</h3>
          <span class="score-text">${section.score} / 100</span>
        </div>
        <p class="row"><strong>Potato says:</strong> ${escapeHtml(section.roast)}</p>
        <p class="row"><strong>The reality:</strong> ${escapeHtml(section.reality)}</p>
        <p class="row fix"><strong>How to fix it:</strong> ${escapeHtml(section.fix)}</p>
      </div>`
    )
    .join('\n');

  const strengthsHtml = report.strengths.map((s) => `<li>${escapeHtml(s)}</li>`).join('\n');
  const redFlagsHtml = report.redFlags.map((r) => `<li>${escapeHtml(r)}</li>`).join('\n');
  const quickWinsHtml = report.quickWins.map((q) => `<li>${escapeHtml(q)}</li>`).join('\n');

  const rewritesHtml = report.rewrites
    .map(
      (rw) => `
      <div class="rewrite-card">
        <div class="rewrite-grid">
          <div class="rw-before">
            <span class="rw-label">Before</span>
            <p>${escapeHtml(rw.before)}</p>
          </div>
          <div class="rw-after">
            <span class="rw-label">After</span>
            <p>${escapeHtml(rw.after)}</p>
          </div>
        </div>
        <p class="rw-why"><strong>Why it works:</strong> ${escapeHtml(rw.why)}</p>
      </div>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Potato HR Report — ${escapeHtml(persona.name)}</title>
  <style>
    @page { margin: 16mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px;
      background: #F8F5EE;
      color: #29251F;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.55;
    }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #FFFDF9;
      border: 1px solid #E3DCD0;
      border-radius: 18px;
      padding: 40px;
    }
    .top-meta {
      font-size: 12px;
      color: #827B70;
      margin-bottom: 12px;
    }
    .verdict {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      border-bottom: 1px solid #E8E1D5;
      padding-bottom: 24px;
      margin-bottom: 24px;
    }
    h1 {
      font-size: 30px;
      line-height: 1.15;
      margin: 0 0 8px 0;
      color: #29251F;
    }
    h2 {
      font-size: 19px;
      margin: 28px 0 12px 0;
      color: #4C356F;
    }
    h3 {
      font-size: 16px;
      margin: 0;
      color: #29251F;
    }
    .score-box {
      min-width: 120px;
      text-align: center;
      padding: 14px 18px;
      border-radius: 14px;
      background: #EEE7F4;
      color: #4C356F;
    }
    .score-num {
      font-size: 36px;
      font-weight: 700;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    .score-sub {
      font-size: 11px;
      margin-top: 6px;
      color: #4C356F;
    }
    .opening {
      font-size: 16px;
      margin: 12px 0 0 0;
      color: #4C356F;
    }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
      margin-top: 12px;
    }
    .box {
      background: #F8F5EE;
      border: 1px solid #E8E1D5;
      border-radius: 12px;
      padding: 18px;
      break-inside: avoid;
    }
    ul, ol {
      margin: 8px 0 0 0;
      padding-left: 18px;
    }
    li {
      margin-bottom: 6px;
      font-size: 14px;
    }
    .section-card {
      border: 1px solid #E8E1D5;
      border-radius: 12px;
      padding: 16px 18px;
      margin-bottom: 12px;
      break-inside: avoid;
    }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #F0EAE0;
      padding-bottom: 8px;
      margin-bottom: 10px;
    }
    .score-text {
      font-weight: 700;
      color: #7452A8;
      font-size: 14px;
      font-variant-numeric: tabular-nums;
    }
    .row {
      margin: 6px 0;
      font-size: 14px;
    }
    .row.fix {
      color: #355940;
    }
    .rewrite-card {
      border: 1px solid #E8E1D5;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 12px;
      break-inside: avoid;
    }
    .rewrite-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .rw-before, .rw-after {
      padding: 12px;
      border-radius: 10px;
      font-size: 13.5px;
    }
    .rw-before {
      background: #FAF2EC;
    }
    .rw-after {
      background: #EFF5F0;
    }
    .rw-label {
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: #827B70;
      margin-bottom: 4px;
    }
    .rw-why {
      margin: 10px 0 0 0;
      font-size: 13px;
      color: #5A5349;
    }
    .closing {
      margin-top: 28px;
      padding: 20px;
      border-radius: 14px;
      background: #EEE7F4;
      color: #29251F;
      break-inside: avoid;
    }
    .closing p {
      margin: 6px 0 0 0;
      font-size: 16px;
      font-weight: 600;
      color: #4C356F;
    }
    .footnote {
      margin-top: 24px;
      font-size: 12px;
      color: #827B70;
      border-top: 1px solid #E8E1D5;
      padding-top: 14px;
    }
    @media print {
      body { background: #FFFDF9; padding: 0; }
      .sheet { border: none; padding: 0; max-width: none; }
    }
    @media (max-width: 640px) {
      .verdict { flex-direction: column; }
      .two-col, .rewrite-grid { grid-template-columns: 1fr; }
      .sheet { padding: 20px; }
    }
  </style>
</head>
<body>
  <article class="sheet">
    <div class="top-meta">
      Potato HR Official Review · ${escapeHtml(persona.name)} · ${escapeHtml(intensityLabel)}${meta.targetRole ? ` · Target: ${escapeHtml(meta.targetRole)}` : ''} · ${escapeHtml(dateLabel)}
    </div>
    <div class="verdict">
      <div>
        <h1>${escapeHtml(report.headline)}</h1>
        <p class="opening">${escapeHtml(report.openingRoast)}</p>
      </div>
      <div class="score-box">
        <div class="score-num">${report.overallScore}</div>
        <div class="score-sub">${escapeHtml(report.scoreLabel)}</div>
      </div>
    </div>

    <h2>The Reality Check</h2>
    <p>${escapeHtml(report.summary)}</p>

    <div class="two-col">
      <div class="box">
        <h3>What You Did Right</h3>
        <ul>${strengthsHtml}</ul>
      </div>
      <div class="box">
        <h3>Potato's Red Flags</h3>
        <ul>${redFlagsHtml}</ul>
      </div>
    </div>

    <h2>Section-by-Section Roast</h2>
    ${sectionsHtml}

    <h2>Resume Glow-Up Plan</h2>
    <div class="box">
      <ol>${quickWinsHtml}</ol>
    </div>

    ${report.rewrites.length > 0 ? `<h2>Before vs After Rewrites</h2>\n${rewritesHtml}` : ''}

    <div class="closing">
      <div class="top-meta" style="margin-bottom:0;">Final Words from ${escapeHtml(persona.name)}</div>
      <p>“${escapeHtml(report.closingLine)}”</p>
    </div>

    <div class="footnote">
      ${escapeHtml(meta.editorialDisclaimer)} Original resume text is never included in exported reports.
    </div>
  </article>
</body>
</html>`;
}

/**
 * Triggers a standalone HTML report download AND avoids popup blockers or window.open.
 */
export function downloadReportFile(report: RoastReport, meta: RoastApiMeta): void {
  const html = buildPrintableReportHtml(report, meta);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safePersona = meta.personality.replace(/[^a-z0-9_-]/gi, '');
  a.href = url;
  a.download = `potato-hr-roast-${safePersona}-${new Date().toISOString().slice(0, 10)}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Builds a concise, PII-free shareable summary of the roast verdict.
 * Never includes the original resume or personal details.
 */
export function buildShareText(report: RoastReport, meta: RoastApiMeta): string {
  const persona = PERSONALITY_BY_ID[meta.personality];
  const intensityLabel = getIntensityLabel(meta.intensity);
  return [
    `I just got my resume roasted by ${persona.name} on Potato HR (${intensityLabel}).`,
    `Score: ${report.overallScore}/100 — "${report.scoreLabel}"`,
    `Verdict: "${report.headline}"`,
    `Final word: "${report.closingLine}"`,
  ].join('\n');
}

export async function shareRoastSummary(
  report: RoastReport,
  meta: RoastApiMeta
): Promise<{ method: 'native' | 'clipboard' | 'failed'; message: string }> {
  const text = buildShareText(report, meta);

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: 'My Potato HR Resume Roast',
        text,
      });
      return { method: 'native', message: 'Shared your Potato verdict.' };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return { method: 'failed', message: 'Share cancelled.' };
      }
      // Fall through to clipboard
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return { method: 'clipboard', message: 'Roast verdict copied to clipboard (no resume data included).' };
    } catch {
      return { method: 'failed', message: 'Could not copy automatically. Try printing or downloading the report instead.' };
    }
  }

  return { method: 'failed', message: 'Sharing is unavailable in this browser.' };
}
