import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const MAX_RATE_ENTRIES = 5000;

interface RateEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateEntry>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const existing = rateLimitStore.get(ip);

  if (!existing || now > existing.resetAt) {
    if (rateLimitStore.size >= MAX_RATE_ENTRIES) {
      for (const [key, entry] of rateLimitStore.entries()) {
        if (now > entry.resetAt) {
          rateLimitStore.delete(key);
        }
      }
      if (rateLimitStore.size >= MAX_RATE_ENTRIES) {
        const oldestKey = rateLimitStore.keys().next().value;
        if (oldestKey) rateLimitStore.delete(oldestKey);
      }
    }
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (existing.count >= RATE_LIMIT_MAX) {
    return true;
  }

  existing.count += 1;
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const DEFAULT_TO_EMAIL = 'abdulahad73055@gmail.com';
const DEFAULT_FROM_EMAIL = 'Portfolio Inquiry <onboarding@resend.dev>';
const UNVERIFIABLE_FREE_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'icloud.com',
]);

function resolveFromEmail(rawFrom?: string): string {
  const trimmed = rawFrom?.trim();
  if (!trimmed) return DEFAULT_FROM_EMAIL;
  const angleMatch = trimmed.match(/<([^>]+)>/);
  const address = (angleMatch ? angleMatch[1] : trimmed).trim().toLowerCase();
  const domain = address.split('@')[1] || '';
  if (!domain || UNVERIFIABLE_FREE_DOMAINS.has(domain)) {
    return DEFAULT_FROM_EMAIL;
  }
  return trimmed;
}

function getEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const isConfigured = Boolean(apiKey && apiKey !== 'MY_RESEND_API_KEY');
  const rawTo = process.env.CONTACT_TO_EMAIL?.trim() || '';
  const toEmail = EMAIL_REGEX.test(rawTo) ? rawTo : DEFAULT_TO_EMAIL;
  const fromEmail = resolveFromEmail(process.env.CONTACT_FROM_EMAIL);
  return { apiKey, isConfigured, toEmail, fromEmail };
}

function getAllowedOrigins(): string[] {
  const raw = process.env.CORS_ORIGIN || '';
  return raw
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      try {
        return new URL(entry).origin.toLowerCase();
      } catch {
        return entry.replace(/\/+$/, '').toLowerCase();
      }
    });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const rawOrigin = req.headers.origin;
    const requestOrigin = rawOrigin?.replace(/\/+$/, '');
    const allowedOrigins = getAllowedOrigins();

    if (
      requestOrigin &&
      allowedOrigins.includes(requestOrigin.toLowerCase())
    ) {
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const { isConfigured } = getEmailConfig();
    res.json({ ok: true, emailConfigured: isConfigured });
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    // Silent honeypot rejection for automated bots
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(200).json({ ok: true });
      return;
    }

    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many inquiries sent recently. Please try again in a few minutes.',
      });
      return;
    }

    const rawName = body.name;
    const rawEmail = body.email;
    const rawMessage = body.message;

    if (
      typeof rawName !== 'string' ||
      typeof rawEmail !== 'string' ||
      typeof rawMessage !== 'string'
    ) {
      res.status(400).json({ error: 'All fields must be valid text.' });
      return;
    }

    const name = stripHeaderBreaks(rawName);
    const email = stripHeaderBreaks(rawEmail);
    const message = rawMessage.trim();

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({ error: 'Please enter a name between 2 and 100 characters.' });
      return;
    }

    if (email.length > 254 || !EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    if (message.length < 10 || message.length > 3000) {
      res.status(400).json({ error: 'Please enter a message between 10 and 3000 characters.' });
      return;
    }

    const { apiKey, isConfigured, toEmail, fromEmail } = getEmailConfig();
    if (!isConfigured) {
      res.status(503).json({
        error:
          'Email delivery is not configured yet. Add RESEND_API_KEY in your environment secrets or email abdulahad73055@gmail.com directly.',
      });
      return;
    }

    const safeNameHtml = escapeHtml(name);
    const safeEmailHtml = escapeHtml(email);
    const safeMessageHtml = escapeHtml(message).replace(/\r?\n/g, '<br />');

    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `Portfolio Inquiry from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
          html: `
            <div style="font-family: Inter, system-ui, sans-serif; color: #1b1c1c; max-width: 600px; line-height: 1.6;">
              <h2 style="margin: 0 0 16px; font-size: 20px; font-weight: 600;">New Portfolio Inquiry</h2>
              <p style="margin: 0 0 8px;"><strong>Name:</strong> ${safeNameHtml}</p>
              <p style="margin: 0 0 16px;"><strong>Email:</strong> ${safeEmailHtml}</p>
              <div style="padding: 16px; background: #fbf9f8; border: 1px solid #e8e8e8;">
                <p style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #6b6b6b;">Message</p>
                <p style="margin: 0;">${safeMessageHtml}</p>
              </div>
            </div>
          `,
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (!resendRes.ok) {
        const errBody = await resendRes.text().catch(() => '');
        console.error('Resend API error:', resendRes.status, errBody);
        if (resendRes.status === 401) {
          res.status(502).json({
            error:
              'Email service rejected the API key. Check RESEND_API_KEY in your environment secrets.',
          });
          return;
        }
        if (resendRes.status === 403) {
          res.status(502).json({
            error:
              'Email service rejected the sender or recipient address. On Resend free testing (onboarding@resend.dev), emails can only go to your Resend account email until a custom domain is verified.',
          });
          return;
        }
        res.status(502).json({
          error: 'Could not send your message right now. Please try again or email directly.',
        });
        return;
      }

      res.status(200).json({ ok: true });
    } catch (error) {
      console.error('Contact email request failed:', error);
      res.status(502).json({
        error: 'Could not send your message right now. Please try again or email directly.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const distIndex = path.join(distDir, 'index.html');

    if (fs.existsSync(distIndex)) {
      app.use(express.static(distDir));
      app.get('*', (req: Request, res: Response) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'Not found' });
          return;
        }
        res.sendFile(distIndex);
      });
    } else {
      app.get('/', (_req: Request, res: Response) => {
        res.json({ ok: true, service: 'portfolio-api' });
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
