import { GoogleGenAI } from '@google/genai';
import { buildSystemInstruction, buildUserPrompt, type PromptInput } from './promptBuilder.ts';
import { ROAST_REPORT_JSON_SCHEMA, validateRoastReport } from './validation.ts';
import type { RoastErrorCode, RoastReport } from '../src/shared/types.ts';

export class ProviderRequestError extends Error {
  readonly code: RoastErrorCode;
  readonly httpStatus: number;
  readonly title: string;
  readonly actionHint: string;
  readonly retryable: boolean;

  constructor(params: {
    code: RoastErrorCode;
    httpStatus: number;
    title: string;
    message: string;
    actionHint: string;
    retryable: boolean;
  }) {
    super(params.message);
    this.name = 'ProviderRequestError';
    this.code = params.code;
    this.httpStatus = params.httpStatus;
    this.title = params.title;
    this.actionHint = params.actionHint;
    this.retryable = params.retryable;
  }
}

export interface GenerateRoastOptions {
  apiKey: string;
  model: string;
  timeoutMs: number;
  input: PromptInput;
}

function getStatusCode(err: unknown): number | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const e = err as Record<string, unknown>;
  if (typeof e.status === 'number') return e.status;
  if (typeof e.statusCode === 'number') return e.statusCode;
  if (e.error && typeof e.error === 'object' && typeof (e.error as Record<string, unknown>).code === 'number') {
    return (e.error as Record<string, unknown>).code as number;
  }
  return undefined;
}

function extractMessageText(err: unknown): string {
  if (err instanceof Error) return err.message.toLowerCase();
  return String(err || '').toLowerCase();
}

function isRetryableProviderError(err: unknown): boolean {
  const status = getStatusCode(err);
  if (status === 429 || status === 502 || status === 503 || status === 504) return true;
  const msg = extractMessageText(err);
  return msg.includes('overloaded') || msg.includes('temporarily unavailable') || msg.includes('econnreset');
}

function mapProviderError(err: unknown): ProviderRequestError {
  if (err instanceof ProviderRequestError) return err;

  const status = getStatusCode(err);
  const msg = extractMessageText(err);

  if (
    msg.includes('abort') ||
    msg.includes('timed out') ||
    msg.includes('timeout') ||
    (err instanceof Error && err.name === 'AbortError')
  ) {
    return new ProviderRequestError({
      code: 'PROVIDER_TIMEOUT',
      httpStatus: 504,
      title: 'Potato overthought your resume and timed out',
      message: 'The AI analysis took longer than expected to respond.',
      actionHint: 'Please wait a few seconds and try roasting again.',
      retryable: true,
    });
  }

  if (
    status === 401 ||
    status === 403 ||
    msg.includes('api_key_invalid') ||
    msg.includes('permission_denied') ||
    msg.includes('invalid api key') ||
    msg.includes('api key not valid')
  ) {
    return new ProviderRequestError({
      code: 'INVALID_API_KEY',
      httpStatus: 502,
      title: 'AI credentials were rejected',
      message: 'The configured GEMINI_API_KEY could not authenticate with the Gemini API.',
      actionHint: 'Check your GEMINI_API_KEY in the Settings > Secrets panel (or Vercel environment variables) and verify it has access.',
      retryable: false,
    });
  }

  if (status === 429 || msg.includes('resource_exhausted') || msg.includes('quota')) {
    return new ProviderRequestError({
      code: 'QUOTA_EXCEEDED',
      httpStatus: 429,
      title: 'Potato hit the AI quota limit',
      message: 'The configured Gemini API key has reached its rate or quota limit.',
      actionHint: 'Wait a minute before trying again, or verify your Gemini API plan/billing tier in Settings > Secrets.',
      retryable: true,
    });
  }

  if (status === 404 || msg.includes('not_found')) {
    return new ProviderRequestError({
      code: 'PROVIDER_ERROR',
      httpStatus: 502,
      title: 'Configured AI model was not found',
      message: 'The requested GEMINI_MODEL is unavailable for the configured API account.',
      actionHint: 'Set GEMINI_MODEL to an available model (for example gemini-helium) in your environment configuration.',
      retryable: false,
    });
  }

  return new ProviderRequestError({
    code: 'PROVIDER_ERROR',
    httpStatus: 502,
    title: 'The AI service stumbled mid-roast',
    message: 'Potato could not complete the analysis due to a temporary provider error.',
    actionHint: 'Try again in a moment. If this keeps happening, double-check your server environment configuration.',
    retryable: true,
  });
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          const timeoutErr = new Error('Request timed out');
          timeoutErr.name = 'AbortError';
          reject(timeoutErr);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Generates a structured resume roast report using Google Gemini Interactions API.
 * - Sets `store: false` so candidate resumes are not retained on the AI server.
 * - Bounded retry (max 1 retry) for transient provider failures only.
 * - Never logs resume text or raw credentials.
 */
export async function generateRoastReport(options: GenerateRoastOptions): Promise<RoastReport> {
  const ai = new GoogleGenAI({
    apiKey: options.apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });

  const systemInstruction = buildSystemInstruction(
    options.input.personality,
    options.input.intensity,
    options.input.experienceLevel
  );
  const userPrompt = buildUserPrompt(options.input);

  const supportsThinkingLevel =
    options.model === 'gemini-helium' ||
    options.model === 'gemini-4-neon' ||
    options.model === 'gemini-4-hydrogen';

  const maxAttempts = 2; // Initial try + 1 bounded retry for transient issues
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          model: options.model,
          system_instruction: systemInstruction,
          input: userPrompt,
          store: false,
          ...(supportsThinkingLevel ? { generation_config: { thinking_level: 'low' } } : {}),
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: ROAST_REPORT_JSON_SCHEMA as unknown as Record<string, unknown>,
          },
        }),
        options.timeoutMs
      );

      const outputText = interaction.output_text;
      if (!outputText || !outputText.trim()) {
        throw new ProviderRequestError({
          code: 'INVALID_AI_RESPONSE',
          httpStatus: 502,
          title: 'Potato returned an empty sheet',
          message: 'The AI finished without returning a structured roast report.',
          actionHint: 'Please try submitting your resume again.',
          retryable: true,
        });
      }

      const validated = validateRoastReport(outputText);
      if (!validated.ok) {
        throw new ProviderRequestError({
          code: 'INVALID_AI_RESPONSE',
          httpStatus: 502,
          title: 'Potato scribbled outside the lines',
          message: validated.message,
          actionHint: 'Please try again so we can generate a properly formatted report.',
          retryable: true,
        });
      }

      return validated.data;
    } catch (err) {
      lastError = err;
      const shouldRetry =
        attempt < maxAttempts &&
        !(err instanceof ProviderRequestError && !err.retryable) &&
        (isRetryableProviderError(err) || (err instanceof ProviderRequestError && err.code === 'INVALID_AI_RESPONSE'));

      if (shouldRetry) {
        await sleep(750 * attempt);
        continue;
      }
      throw mapProviderError(err);
    }
  }

  throw mapProviderError(lastError);
}
