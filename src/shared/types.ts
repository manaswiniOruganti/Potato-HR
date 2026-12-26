/**
 * Shared types for Potato HR frontend and backend.
 * Zero browser-only or Node-only imports so both runtimes stay in sync.
 */

export type PersonalityId =
  | 'sweet'
  | 'flirty'
  | 'bossy'
  | 'indian_mom'
  | 'gen_z'
  | 'fbi';

export type IntensityId = 'mild' | 'medium' | 'crispy';

export type ExperienceLevelId =
  | 'student'
  | 'fresher'
  | 'internship'
  | '0_2_years'
  | '2_5_years'
  | '5_plus_years';

export interface RoastRequestPayload {
  resumeText: string;
  personality: PersonalityId;
  intensity: IntensityId;
  targetRole?: string;
  experienceLevel?: ExperienceLevelId | '';
  additionalContext?: string;
}

export interface RoastSection {
  name: string;
  score: number;
  roast: string;
  reality: string;
  fix: string;
}

export interface RoastRewrite {
  before: string;
  after: string;
  why: string;
}

export interface RoastReport {
  headline: string;
  overallScore: number;
  scoreLabel: string;
  openingRoast: string;
  summary: string;
  sections: RoastSection[];
  strengths: string[];
  redFlags: string[];
  quickWins: string[];
  rewrites: RoastRewrite[];
  closingLine: string;
}

export interface RoastApiMeta {
  personality: PersonalityId;
  intensity: IntensityId;
  targetRole: string | null;
  experienceLevel: ExperienceLevelId | null;
  model: string;
  generatedAt: string;
  editorialDisclaimer: string;
}

export interface RoastApiSuccess {
  ok: true;
  report: RoastReport;
  meta: RoastApiMeta;
}

export type RoastErrorCode =
  | 'INVALID_REQUEST'
  | 'MISSING_API_KEY'
  | 'INVALID_API_KEY'
  | 'QUOTA_EXCEEDED'
  | 'RATE_LIMITED'
  | 'PROVIDER_TIMEOUT'
  | 'PROVIDER_ERROR'
  | 'INVALID_AI_RESPONSE'
  | 'PAYLOAD_TOO_LARGE'
  | 'METHOD_NOT_ALLOWED'
  | 'NETWORK_ERROR';

export interface RoastApiError {
  ok: false;
  error: {
    code: RoastErrorCode;
    title: string;
    message: string;
    actionHint: string;
    retryable: boolean;
  };
}

export type RoastApiResponse = RoastApiSuccess | RoastApiError;

export interface PersonalityMeta {
  id: PersonalityId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  sampleLine: string;
  signatureStyle: string;
  accentHex: string;
  surfaceTint: string;
  imagePath: string;
  imageAlt: string;
  orderNumber: string;
}
