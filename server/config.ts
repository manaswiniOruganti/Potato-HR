import { MAX_RESUME_CHARS, MIN_RESUME_CHARS } from '../src/shared/constants.ts';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

export interface ServerConfig {
  geminiApiKey: string | undefined;
  geminiModel: string;
  requestTimeoutMs: number;
  maxBodyBytes: number;
  rateLimitMaxRequests: number;
  rateLimitWindowMs: number;
  minResumeChars: number;
  maxResumeChars: number;
}

const DISALLOWED_MODELS = new Set([
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-pro',
  'gemini-2.0-flash',
  'gemini-2.0-pro',
  'gemini-2.0-flash-thinking',
]);

export function readServerConfig(): ServerConfig {
  const rawKey = process.env.GEMINI_API_KEY?.trim();
  const isPlaceholder =
    !rawKey ||
    rawKey === 'MY_GEMINI_API_KEY' ||
    rawKey.startsWith('your_') ||
    rawKey.startsWith('YOUR_');

  const rawModel = process.env.GEMINI_MODEL?.trim();
  const geminiModel =
    rawModel && !DISALLOWED_MODELS.has(rawModel) ? rawModel : DEFAULT_GEMINI_MODEL;

  return {
    geminiApiKey: isPlaceholder ? undefined : rawKey,
    geminiModel,
    requestTimeoutMs: 50_000,
    maxBodyBytes: 150 * 1024, // 150 KB JSON ceiling
    rateLimitMaxRequests: 12,
    rateLimitWindowMs: 10 * 60 * 1000, // 10 minutes
    minResumeChars: MIN_RESUME_CHARS,
    maxResumeChars: MAX_RESUME_CHARS,
  };
}
