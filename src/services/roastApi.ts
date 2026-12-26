import type {
  RoastApiError,
  RoastApiResponse,
  RoastRequestPayload,
} from '../shared/types.ts';

const CLIENT_TIMEOUT_MS = 58_000;

export async function requestResumeRoast(
  payload: RoastRequestPayload
): Promise<RoastApiResponse> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ok: false,
      error: {
        code: 'NETWORK_ERROR',
        title: 'You appear to be offline',
        message: 'Potato HR needs an internet connection to send your resume text for AI analysis.',
        actionHint: 'Reconnect to the internet and try again.',
        retryable: true,
      },
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

  try {
    const response = await fetch('/api/roast', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      return {
        ok: false,
        error: {
          code: 'INVALID_AI_RESPONSE',
          title: 'Unexpected server response',
          message: 'The server returned an unreadable response while analysing your resume.',
          actionHint: 'Please wait a moment and try again.',
          retryable: true,
        },
      };
    }

    if (
      data &&
      typeof data === 'object' &&
      'ok' in data &&
      (data as RoastApiResponse).ok === true
    ) {
      return data as RoastApiResponse;
    }

    if (
      data &&
      typeof data === 'object' &&
      'ok' in data &&
      (data as RoastApiError).ok === false &&
      (data as RoastApiError).error
    ) {
      return data as RoastApiError;
    }

    return {
      ok: false,
      error: {
        code: response.status === 413 ? 'PAYLOAD_TOO_LARGE' : 'PROVIDER_ERROR',
        title: 'Analysis could not be completed',
        message: `Server returned status ${response.status}.`,
        actionHint: 'Please try again in a moment.',
        retryable: response.status >= 500 || response.status === 429,
      },
    };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        ok: false,
        error: {
          code: 'PROVIDER_TIMEOUT',
          title: 'Potato took too long to deliberate',
          message: 'The request timed out before receiving your report.',
          actionHint: 'Check your connection and try roasting again.',
          retryable: true,
        },
      };
    }

    return {
      ok: false,
      error: {
        code: 'NETWORK_ERROR',
        title: 'Could not reach the Potato HR server',
        message: 'A network interruption stopped your request before it could finish.',
        actionHint: 'Verify your connection and try again.',
        retryable: true,
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function checkApiHealth(): Promise<{ ok: boolean; configured: boolean; model?: string } | null> {
  try {
    const res = await fetch('/api/health', { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean; configured?: boolean; model?: string };
    return {
      ok: Boolean(data.ok),
      configured: Boolean(data.configured),
      model: data.model,
    };
  } catch {
    return null;
  }
}
