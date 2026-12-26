import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleRoastRequest } from '../server/roastHandler.ts';
import { readServerConfig } from '../server/config.ts';

interface VercelRequestLike extends IncomingMessage {
  body?: unknown;
}

interface VercelResponseLike extends ServerResponse {
  status(code: number): VercelResponseLike;
  json(payload: unknown): void;
}

async function readJsonBody(req: VercelRequestLike, maxBytes: number): Promise<unknown> {
  if (req.body !== undefined) return req.body;

  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function getClientKey(req: VercelRequestLike): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const config = readServerConfig();
  let parsedBody: unknown = undefined;

  if (req.method === 'POST') {
    try {
      parsedBody = await readJsonBody(req, config.maxBodyBytes);
    } catch (err) {
      const tooLarge = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE';
      res.status(tooLarge ? 413 : 400).json({
        ok: false,
        error: {
          code: tooLarge ? 'PAYLOAD_TOO_LARGE' : 'INVALID_REQUEST',
          title: tooLarge ? 'Submission is too large' : 'Invalid JSON payload',
          message: tooLarge
            ? 'The extracted resume text exceeded the server request size limit.'
            : 'The request body could not be read as valid JSON.',
          actionHint: tooLarge
            ? 'Try uploading a shorter resume (1–3 pages).'
            : 'Refresh the page and try again.',
          retryable: false,
        },
      });
      return;
    }
  }

  const result = await handleRoastRequest({
    method: req.method || 'GET',
    body: parsedBody,
    clientKey: getClientKey(req),
  });

  if (result.headers) {
    for (const [key, value] of Object.entries(result.headers)) {
      res.setHeader(key, value);
    }
  }

  res.status(result.status).json(result.body);
}
