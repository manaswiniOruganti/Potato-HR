import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readServerConfig } from './server/config.ts';
import { handleRoastRequest } from './server/roastHandler.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;
  const config = readServerConfig();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Lightweight security headers (avoid X-Frame-Options to remain compatible with preview iframes)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Strict JSON body limit for /api routes
  app.use('/api', express.json({ limit: config.maxBodyBytes }));

  // Handle oversized JSON payloads cleanly
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (!req.path.startsWith('/api')) return next(err);
    const bodyErr = err as { type?: string; status?: number };
    if (bodyErr?.type === 'entity.too.large' || bodyErr?.status === 413) {
      res.status(413).json({
        ok: false,
        error: {
          code: 'PAYLOAD_TOO_LARGE',
          title: 'Submission is too large',
          message: 'The extracted resume text exceeded the server request size limit.',
          actionHint: 'Upload a shorter resume (1–3 pages) and try again.',
          retryable: false,
        },
      });
      return;
    }
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({
        ok: false,
        error: {
          code: 'INVALID_REQUEST',
          title: 'Invalid request body',
          message: 'The request body could not be parsed as valid JSON.',
          actionHint: 'Refresh the page and submit again.',
          retryable: false,
        },
      });
      return;
    }
    next(err);
  });

  // Honest readiness endpoint without exposing keys or internals
  app.get('/api/health', (_req: Request, res: Response) => {
    const liveConfig = readServerConfig();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      configured: Boolean(liveConfig.geminiApiKey),
      model: liveConfig.geminiModel,
    });
  });

  app.all('/api/roast', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const forwarded = req.headers['x-forwarded-for'];
    const clientKey =
      (typeof forwarded === 'string' && forwarded.split(',')[0].trim()) ||
      req.ip ||
      req.socket.remoteAddress ||
      'unknown';

    const result = await handleRoastRequest({
      method: req.method,
      body: req.body,
      clientKey,
    });

    if (result.headers) {
      for (const [key, value] of Object.entries(result.headers)) {
        res.setHeader(key, value);
      }
    }

    res.status(result.status).json(result.body);
  });

  // Vite dev middleware vs static production dist/
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Potato HR server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Potato HR server:', err);
  process.exit(1);
});
