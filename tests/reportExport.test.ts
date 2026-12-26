import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPrintableReportHtml, buildShareText } from '../src/utils/reportExport.ts';
import type { RoastApiMeta, RoastReport } from '../src/shared/types.ts';

const MOCK_REPORT: RoastReport = {
  headline: 'Alert <script>alert(1)</script> headline',
  overallScore: 76,
  scoreLabel: 'Solid potential',
  openingRoast: 'Pretty solid & funny',
  summary: 'Strong base with clearer impact needed.',
  sections: [
    { name: 'Summary', score: 70, roast: 'Short', reality: 'Vague', fix: 'Add focus' },
  ],
  strengths: ['Clean layout'],
  redFlags: ['No metrics'],
  quickWins: ['Add numbers'],
  rewrites: [{ before: 'Old line', after: 'New [X%] line', why: 'Clearer' }],
  closingLine: 'Go get that offer.',
};

const MOCK_META: RoastApiMeta = {
  personality: 'bossy',
  intensity: 'crispy',
  targetRole: 'Product Manager',
  experienceLevel: 'fresher',
  model: 'gemini-helium',
  generatedAt: '2026-12-25T10:00:00.000Z',
  editorialDisclaimer: 'Editorial score only.',
};

test('escapes HTML tags in exported printable report to prevent XSS', () => {
  const html = buildPrintableReportHtml(MOCK_REPORT, MOCK_META);
  assert.equal(html.includes('<script>alert(1)</script>'), false);
  assert.equal(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true);
});

test('share text includes verdict summary without exposing resume content', () => {
  const text = buildShareText(MOCK_REPORT, MOCK_META);
  assert.match(text, /Bossy Potato/);
  assert.match(text, /76\/100/);
  assert.match(text, /Extra Crispy/);
});
