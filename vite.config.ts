/// <reference types="vitest" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import type { IncomingMessage, ServerResponse } from 'node:http';

const MAX_BODY_BYTES = 10 * 1024;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const MAX_CONCURRENT_INSPECTIONS = 4;

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk: Buffer | string) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        if (!raw) {
          resolve({});
          return;
        }
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(new Error('INVALID_JSON'));
          return;
        }
        resolve(parsed as Record<string, unknown>);
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function controlledWebsiteInspectionPlugin(): Plugin {
  const rateBuckets = new Map<string, number[]>();
  let activeInspections = 0;

  return {
    name: 'cybershield-controlled-website-inspection',
    configureServer(server) {
      server.middlewares.use('/api/inspect-website-content', async (req, res) => {
        if (req.method !== 'POST') {
          sendJson(res, 405, {
            ok: false,
            errorCode: 'METHOD_NOT_ALLOWED',
            errorMessage: 'Only POST requests are permitted.',
          });
          return;
        }

        const clientKey = req.socket?.remoteAddress || 'local';
        const now = Date.now();
        const recent = (rateBuckets.get(clientKey) || []).filter(
          (ts) => now - ts < RATE_LIMIT_WINDOW_MS
        );
        if (recent.length >= RATE_LIMIT_MAX_REQUESTS || activeInspections >= MAX_CONCURRENT_INSPECTIONS) {
          rateBuckets.set(clientKey, recent);
          sendJson(res, 429, {
            ok: false,
            errorCode: 'RATE_LIMIT_EXCEEDED',
            errorMessage: 'Too many website inspection requests in a short window. Please wait a minute before retrying.',
          });
          return;
        }
        recent.push(now);
        rateBuckets.set(clientKey, recent);

        let body: Record<string, unknown>;
        try {
          body = await readJsonBody(req);
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          sendJson(res, msg === 'PAYLOAD_TOO_LARGE' ? 413 : 400, {
            ok: false,
            errorCode: 'INVALID_REQUEST',
            errorMessage:
              msg === 'PAYLOAD_TOO_LARGE'
                ? 'Request payload exceeds maximum allowed size.'
                : 'Invalid JSON request body.',
          });
          return;
        }

        const targetUrl = typeof body.url === 'string' ? body.url.trim() : '';
        if (!targetUrl || targetUrl.length > 2048) {
          sendJson(res, 400, {
            ok: false,
            errorCode: 'INVALID_URL',
            errorMessage: 'A non-empty target URL (up to 2048 characters) is required.',
          });
          return;
        }

        activeInspections += 1;
        try {
          const inspectorModule = (await server.ssrLoadModule(
            '/src/engine/website/controlledInspector.ts'
          )) as {
            executeControlledWebsiteInspection: (
              rawUrl: string
            ) => Promise<{ status: string }>;
          };

          const extraction = await inspectorModule.executeControlledWebsiteInspection(targetUrl);
          sendJson(res, 200, {
            ok:
              extraction.status === 'completed' ||
              extraction.status === 'partially_completed',
            extraction,
          });
        } catch {
          sendJson(res, 500, {
            ok: false,
            errorCode: 'RETRIEVAL_FAILED',
            errorMessage: 'Controlled website inspection service encountered an internal error.',
          });
        } finally {
          activeInspections = Math.max(0, activeInspections - 1);
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), controlledWebsiteInspectionPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'node',
  },
});
