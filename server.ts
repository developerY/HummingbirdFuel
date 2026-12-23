import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const DEFAULT_FROM_EMAIL = 'contact@hummingbirdfuel.com';
const DEFAULT_TO_EMAIL = 'developer@ylabz.com';

const ALLOWED_CATEGORIES = new Set([
  'Personalized Microdose Protocol Advice',
  'Athletic Team & High-Output Executive Wholesale',
  'Clinical Research & Pharmacokinetic Press',
  'Order Inquiries & International Priority Shipping',
  'Dosage & Protocol Advice',
  'Order & Shipping Support',
  'Athletic Team / Wholesale',
  'Research & Clinical Press',
  'General Inquiry',
]);

// Sliding-window rate limiter: max 5 contact submissions per 15 minutes per IP
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_WINDOW_MS;

  // Periodic cleanup to keep map bounded
  if (rateBuckets.size > 2000) {
    for (const [key, timestamps] of rateBuckets.entries()) {
      const fresh = timestamps.filter((t) => t > windowStart);
      if (fresh.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, fresh);
    }
  }

  const existing = (rateBuckets.get(ip) || []).filter((t) => t > windowStart);
  if (existing.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, existing);
    return true;
  }

  existing.push(now);
  rateBuckets.set(ip, existing);
  return false;
}

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n\t\x00-\x1f\x7f]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail(email: string): boolean {
  if (email.length < 5 || email.length > 254) return false;
  if (/[\r\n<>()[\]\\,;:\s"]/.test(email)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isAllowedWorkerUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    // Block loopback, link-local, and RFC1918 private network addresses
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface ContactEmailPayload {
  name: string;
  email: string;
  category: string;
  message: string;
}

async function sendViaCloudflareEmailService(payload: ContactEmailPayload): Promise<void> {
  const fromEmail = (process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM_EMAIL).trim();
  const toEmail = (process.env.CONTACT_TO_EMAIL || DEFAULT_TO_EMAIL).trim();
  const accountId = (process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
  const apiToken = (process.env.CLOUDFLARE_API_TOKEN || '').trim();
  const workerUrlRaw = (process.env.CLOUDFLARE_EMAIL_WORKER_URL || '').trim();
  const workerSecret = (process.env.CLOUDFLARE_EMAIL_WORKER_SECRET || '').trim();

  if (!isValidEmail(fromEmail) || !isValidEmail(toEmail)) {
    throw new Error('CONFIG_INVALID_EMAIL');
  }

  const safeSubject = stripHeaderControls(
    `[Hummingbird Fuel] ${payload.category} — ${payload.name}`
  ).slice(0, 160);

  const submittedAt = new Date().toISOString();

  const textBody = [
    'New Hummingbird Fuel Contact Inquiry',
    '====================================',
    `Name:     ${payload.name}`,
    `Email:    ${payload.email}`,
    `Category: ${payload.category}`,
    `Received: ${submittedAt}`,
    '',
    'Message:',
    payload.message,
  ].join('\n');

  const htmlBody = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#0e0e10;color:#e5e1e4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <div style="max-width:600px;margin:0 auto;background:#121318;border:1px solid #282a36;border-radius:16px;padding:28px;">
      <div style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#ff5a1f;font-weight:700;margin-bottom:8px;">
        Hummingbird Fuel • Contact Form
      </div>
      <h2 style="margin:0 0 20px 0;font-size:20px;color:#e5e1e4;">${escapeHtml(payload.category)}</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px;">
        <tr>
          <td style="padding:8px 0;color:#8d90a5;width:110px;">Name</td>
          <td style="padding:8px 0;color:#e5e1e4;font-weight:600;">${escapeHtml(payload.name)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#8d90a5;">Reply-To</td>
          <td style="padding:8px 0;color:#ffb59e;">${escapeHtml(payload.email)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#8d90a5;">Received</td>
          <td style="padding:8px 0;color:#8d90a5;">${escapeHtml(submittedAt)}</td>
        </tr>
      </table>
      <div style="padding:16px;background:#1c1b1d;border:1px solid #282a36;border-radius:10px;white-space:pre-wrap;line-height:1.6;font-size:14px;color:#e5e1e4;">${escapeHtml(payload.message)}</div>
    </div>
  </body>
</html>`;

  const restEmailPayload = {
    from: fromEmail,
    to: [toEmail],
    reply_to: payload.email,
    subject: safeSubject,
    text: textBody,
    html: htmlBody,
  };

  // Path 1: Cloudflare Email Sending REST API (works on Workers Free plan for verified destination addresses)
  if (accountId && apiToken) {
    if (!/^[a-zA-Z0-9_-]{8,64}$/.test(accountId)) {
      throw new Error('CONFIG_INVALID_ACCOUNT_ID');
    }

    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/email/sending/send`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(restEmailPayload),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        console.error(
          `[contact] Cloudflare Email Sending REST API failed (${response.status}):`,
          errBody.slice(0, 500)
        );
        if (response.status === 403 || errBody.includes('E_RECIPIENT_PLAN_RESTRICTED')) {
          throw new Error('CLOUDFLARE_RECIPIENT_RESTRICTED');
        }
        throw new Error(`CLOUDFLARE_HTTP_${response.status}`);
      }
      return;
    } finally {
      clearTimeout(timeout);
    }
  }

  // Path 2: Optional Cloudflare Worker endpoint backed by native `send_email` binding (Workers Free plan)
  if (workerUrlRaw) {
    const validatedUrl = isAllowedWorkerUrl(workerUrlRaw);
    if (!validatedUrl) {
      throw new Error('CONFIG_INVALID_WORKER_URL');
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (workerSecret) {
        headers['Authorization'] = `Bearer ${workerSecret}`;
      }

      const response = await fetch(validatedUrl.toString(), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          category: payload.category,
          message: payload.message,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        console.error(
          `[contact] Cloudflare Email Worker failed (${response.status}):`,
          errBody.slice(0, 500)
        );
        throw new Error(`WORKER_HTTP_${response.status}`);
      }
      return;
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new Error('CONFIG_MISSING');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many messages submitted recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};

    // Silent honeypot trap for automated bots
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(200).json({ ok: true, message: 'Message sent.' });
      return;
    }

    const rawName = typeof body.name === 'string' ? stripHeaderControls(body.name) : '';
    const rawEmail = typeof body.email === 'string' ? stripHeaderControls(body.email).toLowerCase() : '';
    const rawCategory = typeof body.category === 'string' ? stripHeaderControls(body.category) : 'General Inquiry';
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

    if (rawName.length < 1 || rawName.length > 120) {
      res.status(400).json({ ok: false, error: 'Please provide your name (1–120 characters).' });
      return;
    }

    if (!isValidEmail(rawEmail)) {
      res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
      return;
    }

    if (rawMessage.length < 5 || rawMessage.length > 4000) {
      res.status(400).json({ ok: false, error: 'Please enter a message between 5 and 4,000 characters.' });
      return;
    }

    const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : 'General Inquiry';

    try {
      await sendViaCloudflareEmailService({
        name: rawName,
        email: rawEmail,
        category,
        message: rawMessage,
      });

      // Intentionally generic acknowledgment — never expose destination or sender email addresses
      res.status(200).json({
        ok: true,
        message: 'Message sent.',
      });
    } catch (error) {
      const code = error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      if (code === 'CONFIG_MISSING') {
        console.error(
          '[contact] Missing Cloudflare Email Service configuration. Set CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN (or CLOUDFLARE_EMAIL_WORKER_URL) in Secrets.'
        );
        res.status(503).json({
          ok: false,
          error: 'Email delivery is not configured yet. Please configure Cloudflare Email Service credentials.',
        });
        return;
      }

      res.status(502).json({
        ok: false,
        error: 'Unable to send your message right now. Please try again shortly.',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[hummingbird-fuel] Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
