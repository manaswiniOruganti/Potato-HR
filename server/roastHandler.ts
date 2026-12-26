import { readServerConfig, type ServerConfig } from './config.ts';
import { generateRoastReport, ProviderRequestError } from './geminiService.ts';
import { MemoryRateLimiter } from './rateLimiter.ts';
import { validateRoastRequest } from './validation.ts';
import type { RoastApiResponse, RoastReport } from '../src/shared/types.ts';
import type { PromptInput } from './promptBuilder.ts';

export interface HandlerResult {
  status: number;
  body: RoastApiResponse;
  headers?: Record<string, string>;
}

export interface RoastHandlerDeps {
  getConfig?: () => ServerConfig;
  generateReport?: (options: {
    apiKey: string;
    model: string;
    timeoutMs: number;
    input: PromptInput;
  }) => Promise<RoastReport>;
  rateLimiter?: MemoryRateLimiter;
}

const defaultRateLimiter = new MemoryRateLimiter(12, 10 * 60 * 1000);

export const EDITORIAL_DISCLAIMER =
  'This score is a playful editorial assessment of writing clarity and evidence — not an ATS score or probability of being hired.';

/**
 * Framework-agnostic request handler for POST /api/roast.
 * Shared by both Express (server.ts) and Vercel Serverless Functions (api/roast.ts).
 */
export async function handleRoastRequest(
  params: {
    method: string;
    body: unknown;
    clientKey: string;
  },
  deps: RoastHandlerDeps = {}
): Promise<HandlerResult> {
  if (params.method !== 'POST') {
    return {
      status: 405,
      headers: { Allow: 'POST' },
      body: {
        ok: false,
        error: {
          code: 'METHOD_NOT_ALLOWED',
          title: 'Method not allowed',
          message: 'Use POST to submit a resume for analysis.',
          actionHint: 'Send a JSON POST request to /api/roast.',
          retryable: false,
        },
      },
    };
  }

  const getConfig = deps.getConfig ?? readServerConfig;
  const config = getConfig();

  // Check rate limit first to protect API quota from bursts.
  const limiter = deps.rateLimiter ?? defaultRateLimiter;
  const rate = limiter.check(params.clientKey);
  if (!rate.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfterSec) },
      body: {
        ok: false,
        error: {
          code: 'RATE_LIMITED',
          title: 'Easy there, rapid-fire applicant',
          message: 'You have sent several roast requests in a short window.',
          actionHint: `Please wait about ${Math.ceil(rate.retryAfterSec / 60)} minute(s) and try again.`,
          retryable: true,
        },
      },
    };
  }

  // Validate request body shape & lengths.
  const validated = validateRoastRequest(params.body);
  if (!validated.ok) {
    return {
      status: 400,
      body: {
        ok: false,
        error: {
          code: 'INVALID_REQUEST',
          title: 'Something looks off with this submission',
          message: validated.message,
          actionHint: 'Double-check your uploaded resume and selected options, then submit again.',
          retryable: false,
        },
      },
    };
  }

  // Check server-side credential availability honestly (never simulate AI output).
  if (!config.geminiApiKey) {
    return {
      status: 503,
      body: {
        ok: false,
        error: {
          code: 'MISSING_API_KEY',
          title: 'AI service is not configured yet',
          message:
            'No GEMINI_API_KEY was found on the server, so Potato HR cannot run a real AI analysis right now.',
          actionHint:
            'Set GEMINI_API_KEY in the Settings > Secrets panel (or in your server / Vercel environment variables) and restart or redeploy.',
          retryable: false,
        },
      },
    };
  }

  const generate = deps.generateReport ?? generateRoastReport;

  try {
    const report = await generate({
      apiKey: config.geminiApiKey,
      model: config.geminiModel,
      timeoutMs: config.requestTimeoutMs,
      input: {
        resumeText: validated.data.resumeText,
        personality: validated.data.personality,
        intensity: validated.data.intensity,
        targetRole: validated.data.targetRole,
        experienceLevel: validated.data.experienceLevel,
        additionalContext: validated.data.additionalContext,
      },
    });

    return {
      status: 200,
      body: {
        ok: true,
        report,
        meta: {
          personality: validated.data.personality,
          intensity: validated.data.intensity,
          targetRole: validated.data.targetRole ?? null,
          experienceLevel: validated.data.experienceLevel ?? null,
          model: config.geminiModel,
          generatedAt: new Date().toISOString(),
          editorialDisclaimer: EDITORIAL_DISCLAIMER,
        },
      },
    };
  } catch (err) {
    if (err instanceof ProviderRequestError) {
      return {
        status: err.httpStatus,
        body: {
          ok: false,
          error: {
            code: err.code,
            title: err.title,
            message: err.message,
            actionHint: err.actionHint,
            retryable: err.retryable,
          },
        },
      };
    }

    return {
      status: 500,
      body: {
        ok: false,
        error: {
          code: 'PROVIDER_ERROR',
          title: 'Unexpected error during analysis',
          message: 'Potato HR ran into an unexpected server error while processing your request.',
          actionHint: 'Please try again in a moment.',
          retryable: true,
        },
      },
    };
  }
}
