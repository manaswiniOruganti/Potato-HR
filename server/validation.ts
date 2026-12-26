import { z } from 'zod';
import {
  MAX_CONTEXT_CHARS,
  MAX_RESUME_CHARS,
  MAX_TARGET_ROLE_CHARS,
  MIN_RESUME_CHARS,
} from '../src/shared/constants.ts';
import type { RoastReport } from '../src/shared/types.ts';

export const personalitySchema = z.enum([
  'sweet',
  'flirty',
  'bossy',
  'indian_mom',
  'gen_z',
  'fbi',
]);

export const intensitySchema = z.enum(['mild', 'medium', 'crispy']);

export const experienceLevelSchema = z.enum([
  'student',
  'fresher',
  'internship',
  '0_2_years',
  '2_5_years',
  '5_plus_years',
]);

export const roastRequestSchema = z.object({
  resumeText: z
    .string()
    .transform((v) => v.replace(/\r\n/g, '\n').trim())
    .refine((v) => v.length >= MIN_RESUME_CHARS, {
      message: `Resume text is too short (minimum ${MIN_RESUME_CHARS} characters). Make sure the uploaded document contains selectable resume content.`,
    })
    .refine((v) => v.length <= MAX_RESUME_CHARS, {
      message: `Resume text exceeds the ${MAX_RESUME_CHARS.toLocaleString()}-character limit. Try uploading a concise 1–3 page resume.`,
    }),
  personality: personalitySchema,
  intensity: intensitySchema,
  targetRole: z
    .string()
    .max(MAX_TARGET_ROLE_CHARS, `Target role must be under ${MAX_TARGET_ROLE_CHARS} characters.`)
    .optional()
    .transform((v) => v?.trim() || undefined),
  experienceLevel: z
    .union([experienceLevelSchema, z.literal('')])
    .optional()
    .transform((v) => (v ? v : undefined)),
  additionalContext: z
    .string()
    .max(MAX_CONTEXT_CHARS, `Additional context must be under ${MAX_CONTEXT_CHARS} characters.`)
    .optional()
    .transform((v) => v?.trim() || undefined),
});

export interface ValidatedRoastRequest {
  resumeText: string;
  personality: z.infer<typeof personalitySchema>;
  intensity: z.infer<typeof intensitySchema>;
  targetRole?: string;
  experienceLevel?: z.infer<typeof experienceLevelSchema>;
  additionalContext?: string;
}

const scoreSchema = z
  .number()
  .finite()
  .transform((n) => Math.max(0, Math.min(100, Math.round(n))));

const nonEmptyText = z.string().trim().min(1);

export const roastSectionSchema = z.object({
  name: nonEmptyText.max(100),
  score: scoreSchema,
  roast: nonEmptyText.max(600),
  reality: nonEmptyText.max(600),
  fix: nonEmptyText.max(600),
});

export const roastRewriteSchema = z.object({
  before: nonEmptyText.max(500),
  after: nonEmptyText.max(600),
  why: nonEmptyText.max(500),
});

export const roastReportSchema = z.object({
  headline: nonEmptyText.max(180),
  overallScore: scoreSchema,
  scoreLabel: nonEmptyText.max(100),
  openingRoast: nonEmptyText.max(700),
  summary: nonEmptyText.max(900),
  sections: z.array(roastSectionSchema).min(3).max(6),
  strengths: z.array(nonEmptyText.max(320)).min(2).max(5),
  redFlags: z.array(nonEmptyText.max(320)).min(2).max(5),
  quickWins: z.array(nonEmptyText.max(360)).min(3).max(6),
  rewrites: z.array(roastRewriteSchema).max(4),
  closingLine: nonEmptyText.max(500),
});

export function validateRoastRequest(
  rawBody: unknown
): { ok: true; data: ValidatedRoastRequest } | { ok: false; message: string } {
  const result = roastRequestSchema.safeParse(rawBody);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const message = firstIssue?.message || 'Please check your resume and roast settings, then try again.';
    return { ok: false, message };
  }
  return {
    ok: true,
    data: result.data,
  };
}

export function validateRoastReport(rawText: string): { ok: true; data: RoastReport } | { ok: false; message: string } {
  let parsedJson: unknown;
  try {
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    parsedJson = JSON.parse(cleaned);
  } catch {
    return {
      ok: false,
      message: 'The AI response was not valid structured JSON.',
    };
  }

  const validated = roastReportSchema.safeParse(parsedJson);
  if (!validated.success) {
    return {
      ok: false,
      message: 'The AI response did not match the required report structure.',
    };
  }

  const d = validated.data;
  return {
    ok: true,
    data: {
      ...d,
      sections: d.sections.slice(0, 6),
      strengths: d.strengths.slice(0, 4),
      redFlags: d.redFlags.slice(0, 4),
      quickWins: d.quickWins.slice(0, 5),
      rewrites: d.rewrites.slice(0, 3),
    },
  };
}

/**
 * JSON Schema for Gemini Interactions API `response_format`.
 * Uses standard lowercase JSON Schema types.
 */
export const ROAST_REPORT_JSON_SCHEMA = {
  type: 'object',
  properties: {
    headline: {
      type: 'string',
      description: 'Funny overall verdict headline in the selected Potato voice (8-16 words).',
    },
    overallScore: {
      type: 'integer',
      description: 'Playful editorial score from 0 to 100 based fairly on the candidate experience level.',
    },
    scoreLabel: {
      type: 'string',
      description: 'Short editorial label for the score, e.g. "Promising but needs sharper evidence".',
    },
    openingRoast: {
      type: 'string',
      description: 'Personalised humorous opening referencing real specifics found in the resume.',
    },
    summary: {
      type: 'string',
      description: 'Serious, constructive professional assessment of the resume.',
    },
    sections: {
      type: 'array',
      description: '4 to 6 relevant resume sections that actually appear in or are notably missing from the resume.',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Section name, e.g. Professional Summary, Projects, Experience, Skills, Education.' },
          score: { type: 'integer', description: 'Section editorial score 0-100.' },
          roast: { type: 'string', description: 'Personality-specific funny observation referencing actual content.' },
          reality: { type: 'string', description: 'Actual factual weakness or missing evidence.' },
          fix: { type: 'string', description: 'Specific, realistic improvement recommendation without inventing facts.' },
        },
        required: ['name', 'score', 'roast', 'reality', 'fix'],
      },
    },
    strengths: {
      type: 'array',
      description: '2 to 4 concrete strengths grounded in the resume text.',
      items: { type: 'string' },
    },
    redFlags: {
      type: 'array',
      description: '2 to 4 specific weaknesses or missing-evidence flags with witty yet helpful phrasing.',
      items: { type: 'string' },
    },
    quickWins: {
      type: 'array',
      description: '3 to 5 high-impact, actionable quick fixes the candidate can make today.',
      items: { type: 'string' },
    },
    rewrites: {
      type: 'array',
      description: 'Up to 3 suggested before-and-after rewrites using real lines from the resume. Use placeholders like [X%] or [N users] whenever a metric is unknown — never invent numbers.',
      items: {
        type: 'object',
        properties: {
          before: { type: 'string', description: 'Verbatim or close original sentence from the resume.' },
          after: { type: 'string', description: 'Stronger rewrite that preserves truthfulness and uses [brackets] for any missing metric.' },
          why: { type: 'string', description: 'Concise explanation of why the rewrite is stronger.' },
        },
        required: ['before', 'after', 'why'],
      },
    },
    closingLine: {
      type: 'string',
      description: 'Memorable final Potato message in the selected personality voice.',
    },
  },
  required: [
    'headline',
    'overallScore',
    'scoreLabel',
    'openingRoast',
    'summary',
    'sections',
    'strengths',
    'redFlags',
    'quickWins',
    'rewrites',
    'closingLine',
  ],
} as const;
