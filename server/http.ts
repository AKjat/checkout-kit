import type { IncomingMessage, ServerResponse } from 'node:http';
import type { HandlerResult } from './razorpay';

type Handler = (body: unknown) => HandlerResult | Promise<HandlerResult>;

async function readJson(req: IncomingMessage & { body?: unknown }): Promise<unknown> {
  // Vercel pre-parses JSON bodies; plain Node (Vite middleware) does not.
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

/** Wraps a handler as a Node (req, res) function: POST only, JSON in, JSON out. */
export function toNodeHandler(handler: Handler) {
  return async (req: IncomingMessage & { body?: unknown }, res: ServerResponse) => {
    const send = (status: number, body: unknown) => {
      res.statusCode = status;
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'no-store');
      res.end(JSON.stringify(body));
    };
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return send(405, { error: 'Method not allowed.' });
    }
    let body: unknown;
    try {
      body = await readJson(req);
    } catch {
      return send(400, { error: 'Invalid JSON body.' });
    }
    try {
      const result = await handler(body);
      send(result.status, result.body);
    } catch {
      send(500, { error: 'Unexpected server error.' });
    }
  };
}
