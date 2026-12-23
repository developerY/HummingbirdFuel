interface EmailAddress {
  email: string;
  name?: string;
}

interface EmailSendOptions {
  from: string | EmailAddress;
  to: string | EmailAddress | (string | EmailAddress)[];
  replyTo?: string | EmailAddress;
  subject: string;
  text?: string;
  html?: string;
}

interface SendEmailBinding {
  send(message: EmailSendOptions): Promise<{ messageId?: string } | void>;
}

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  EMAIL: SendEmailBinding;
  ASSETS: AssetsBinding;
}

const FROM_EMAIL = 'contact@hummingbirdfuel.com';
const TO_EMAIL = 'developer@ylabz.com';
const MAX_BODY_BYTES = 16 * 1024;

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

function jsonResponse(data: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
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

async function handleContactPost(request: Request, env: Env): Promise<Response> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (!Number.isFinite(declaredBytes) || declaredBytes > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, error: 'Submission is too large.' }, 413);
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid request body.' }, 400);
  }

  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: 'Submission is too large.' }, 413);
  }

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  // Silent honeypot trap for automated bots
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return jsonResponse({ ok: true, message: 'Message sent.' }, 200);
  }

  const rawName = typeof body.name === 'string' ? stripHeaderControls(body.name) : '';
  const rawEmail = typeof body.email === 'string' ? stripHeaderControls(body.email).toLowerCase() : '';
  const rawCategory = typeof body.category === 'string' ? stripHeaderControls(body.category) : 'General Inquiry';
  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

  if (rawName.length < 1 || rawName.length > 120) {
    return jsonResponse({ ok: false, error: 'Please provide your name (1–120 characters).' }, 400);
  }

  if (!isValidEmail(rawEmail)) {
    return jsonResponse({ ok: false, error: 'Please provide a valid email address.' }, 400);
  }

  if (rawMessage.length < 5 || rawMessage.length > 4000) {
    return jsonResponse({ ok: false, error: 'Please enter a message between 5 and 4,000 characters.' }, 400);
  }

  const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : 'General Inquiry';
  const subject = stripHeaderControls(`[Hummingbird Fuel] ${category} — ${rawName}`).slice(0, 160);
  const submittedAt = new Date().toISOString();

  const textBody = [
    'New Hummingbird Fuel Contact Inquiry',
    '====================================',
    `Name:     ${rawName}`,
    `Email:    ${rawEmail}`,
    `Category: ${category}`,
    `Received: ${submittedAt}`,
    '',
    'Message:',
    rawMessage,
  ].join('\n');

  const htmlBody = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#0e0e10;color:#e5e1e4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <div style="max-width:600px;margin:0 auto;background:#121318;border:1px solid #282a36;border-radius:16px;padding:28px;">
      <div style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#ff5a1f;font-weight:700;margin-bottom:8px;">
        Hummingbird Fuel • Contact Form
      </div>
      <h2 style="margin:0 0 20px 0;font-size:20px;color:#e5e1e4;">${escapeHtml(category)}</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px;">
        <tr>
          <td style="padding:8px 0;color:#8d90a5;width:110px;">Name</td>
          <td style="padding:8px 0;color:#e5e1e4;font-weight:600;">${escapeHtml(rawName)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#8d90a5;">Reply-To</td>
          <td style="padding:8px 0;color:#ffb59e;">${escapeHtml(rawEmail)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#8d90a5;">Received</td>
          <td style="padding:8px 0;color:#8d90a5;">${escapeHtml(submittedAt)}</td>
        </tr>
      </table>
      <div style="padding:16px;background:#1c1b1d;border:1px solid #282a36;border-radius:10px;white-space:pre-wrap;line-height:1.6;font-size:14px;color:#e5e1e4;">${escapeHtml(rawMessage)}</div>
    </div>
  </body>
</html>`;

  try {
    await env.EMAIL.send({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      replyTo: rawEmail,
      subject,
      text: textBody,
      html: htmlBody,
    });

    // Deliberately generic acknowledgment — never expose destination or sender email addresses
    return jsonResponse({ ok: true, message: 'Message sent.' }, 200);
  } catch (error) {
    const errCode =
      error instanceof Error && 'code' in error ? String((error as { code?: unknown }).code) : '';
    console.error('[worker/contact] env.EMAIL.send failed:', errCode || error);
    return jsonResponse(
      { ok: false, error: 'Unable to send your message right now. Please try again shortly.' },
      502
    );
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/contact') {
      if (request.method !== 'POST') {
        return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
      }
      return handleContactPost(request, env);
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ ok: false, error: 'Not found.' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
