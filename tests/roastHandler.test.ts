import assert from 'node:assert/strict';
import test from 'node:test';
import type { ServerConfig } from '../server/config.ts';
import { ProviderRequestError } from '../server/geminiService.ts';
import { MemoryRateLimiter } from '../server/rateLimiter.ts';
import { handleRoastRequest } from '../server/roastHandler.ts';
import type { RoastReport } from '../src/shared/types.ts';

const VALID_RESUME =
  'Jordan Patel\nBusiness Analyst\nExperience: Analysed monthly sales spreadsheets for regional teams and presented KPI updates during quarterly reviews.\nSkills: SQL, Excel, Tableau, Stakeholder Management, Requirements Gathering.';

const BASE_CONFIG: ServerConfig = {
  geminiApiKey: 'test-key-placeholder',
  geminiModel: 'gemini-helium',
  requestTimeoutMs: 5000,
  maxBodyBytes: 150 * 1024,
  rateLimitMaxRequests: 10,
  rateLimitWindowMs: 60_000,
  minResumeChars: 80,
  maxResumeChars: 30_000,
};

const VALID_REPORT: RoastReport = {
  headline: 'Spreadsheet wizard who forgot the numbers',
  overallScore: 74,
  scoreLabel: 'Promising draft',
  openingRoast: 'Exhibit A: SQL and Tableau listed without a single outcome on record.',
  summary: 'Good analytical baseline that would improve quickly with scoped metrics and examples.',
  sections: [
    { name: 'Summary', score: 65, roast: 'Missing in action.', reality: 'No opening positioning.', fix: 'Add a 2-line target role summary.' },
    { name: 'Experience', score: 70, roast: 'Where are the receipts?', reality: 'Duties listed instead of results.', fix: 'Add cadence and team impact.' },
    { name: 'Skills', score: 82, roast: 'Strong toolset.', reality: 'Needs proof in bullets.', fix: 'Link Tableau and SQL directly to deliverables.' },
    { name: 'Readability', score: 78, roast: 'Tidy case file.', reality: 'Short text density.', fix: 'Use crisp action-verb bullets.' },
  ],
  strengths: ['Relevant analytics toolkit (SQL, Excel, Tableau)', 'Clear business audience focus'],
  redFlags: ['No quantified impact', 'Generic duty-based phrasing'],
  quickWins: ['Add a concise headline', 'Connect tools to bullets', 'Quantify review cadence'],
  rewrites: [
    {
      before: 'Analysed monthly sales spreadsheets for regional teams.',
      after: 'Analysed monthly sales data in Excel/SQL for [N] regional teams to surface trends ahead of quarterly reviews.',
      why: 'Shows audience and tools while using an honest placeholder.',
    },
  ],
  closingLine: 'Case remains open pending hard numerical evidence.',
};

test('returns 405 for non-POST requests', async () => {
  const res = await handleRoastRequest(
    { method: 'GET', body: undefined, clientKey: 'tester-1' },
    { getConfig: () => BASE_CONFIG, rateLimiter: new MemoryRateLimiter(10, 60_000) }
  );
  assert.equal(res.status, 405);
  assert.equal(res.body.ok, false);
});

test('returns honest 503 configuration error when GEMINI_API_KEY is missing', async () => {
  const res = await handleRoastRequest(
    {
      method: 'POST',
      body: { resumeText: VALID_RESUME, personality: 'fbi', intensity: 'medium' },
      clientKey: 'tester-2',
    },
    {
      getConfig: () => ({ ...BASE_CONFIG, geminiApiKey: undefined }),
      rateLimiter: new MemoryRateLimiter(10, 60_000),
    }
  );
  assert.equal(res.status, 503);
  assert.equal(res.body.ok, false);
  if (!res.body.ok) {
    assert.equal(res.body.error.code, 'MISSING_API_KEY');
  }
});

test('returns 400 for invalid personality or short resume', async () => {
  const res = await handleRoastRequest(
    {
      method: 'POST',
      body: { resumeText: VALID_RESUME, personality: 'unknown_potato', intensity: 'medium' },
      clientKey: 'tester-3',
    },
    { getConfig: () => BASE_CONFIG, rateLimiter: new MemoryRateLimiter(10, 60_000) }
  );
  assert.equal(res.status, 400);
  assert.equal(res.body.ok, false);
});

test('enforces rate limit cleanly', async () => {
  const limiter = new MemoryRateLimiter(1, 60_000);
  const deps = {
    getConfig: () => BASE_CONFIG,
    rateLimiter: limiter,
    generateReport: async () => VALID_REPORT,
  };
  const first = await handleRoastRequest(
    {
      method: 'POST',
      body: { resumeText: VALID_RESUME, personality: 'fbi', intensity: 'mild' },
      clientKey: 'same-ip',
    },
    deps
  );
  const second = await handleRoastRequest(
    {
      method: 'POST',
      body: { resumeText: VALID_RESUME, personality: 'fbi', intensity: 'mild' },
      clientKey: 'same-ip',
    },
    deps
  );
  assert.equal(first.status, 200);
  assert.equal(second.status, 429);
  assert.equal(second.body.ok, false);
});

test('propagates provider timeout and quota errors transparently', async () => {
  const timeoutRes = await handleRoastRequest(
    {
      method: 'POST',
      body: { resumeText: VALID_RESUME, personality: 'gen_z', intensity: 'crispy' },
      clientKey: 'tester-timeout',
    },
    {
      getConfig: () => BASE_CONFIG,
      rateLimiter: new MemoryRateLimiter(10, 60_000),
      generateReport: async () => {
        throw new ProviderRequestError({
          code: 'PROVIDER_TIMEOUT',
          httpStatus: 504,
          title: 'Timed out',
          message: 'AI timed out.',
          actionHint: 'Retry shortly.',
          retryable: true,
        });
      },
    }
  );
  assert.equal(timeoutRes.status, 504);

  const quotaRes = await handleRoastRequest(
    {
      method: 'POST',
      body: { resumeText: VALID_RESUME, personality: 'sweet', intensity: 'mild' },
      clientKey: 'tester-quota',
    },
    {
      getConfig: () => BASE_CONFIG,
      rateLimiter: new MemoryRateLimiter(10, 60_000),
      generateReport: async () => {
        throw new ProviderRequestError({
          code: 'QUOTA_EXCEEDED',
          httpStatus: 429,
          title: 'Quota hit',
          message: 'Quota exceeded.',
          actionHint: 'Wait a minute.',
          retryable: true,
        });
      },
    }
  );
  assert.equal(quotaRes.status, 429);
});

test('returns structured report and editorial disclaimer on success', async () => {
  const res = await handleRoastRequest(
    {
      method: 'POST',
      body: {
        resumeText: VALID_RESUME,
        personality: 'fbi',
        intensity: 'medium',
        targetRole: 'Business Analyst',
        experienceLevel: '0_2_years',
      },
      clientKey: 'tester-success',
    },
    {
      getConfig: () => BASE_CONFIG,
      rateLimiter: new MemoryRateLimiter(10, 60_000),
      generateReport: async () => VALID_REPORT,
    }
  );

  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  if (res.body.ok) {
    assert.equal(res.body.report.overallScore, 74);
    assert.equal(res.body.meta.personality, 'fbi');
    assert.match(res.body.meta.editorialDisclaimer, /not an ATS score/i);
  }
});
