interface EmailBinding {
  send(message: {
    from: string;
    to: string;
    replyTo?: string;
    subject: string;
    text?: string;
    html?: string;
  }): Promise<void>;
}

interface Env {
  EMAIL: EmailBinding;
  CONTACT_RELAY_SECRET?: string;
}

const FROM_EMAIL = 'contact@hummingbirdfuel.com';
const TO_EMAIL = 'developer@ylabz.com';

function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const bufA = enc.encode(a);
  const bufB = enc.encode(b);
  if (bufA.length !== bufB.length) return false;
  let diff = 0;
  for (let i = 0; i < bufA.length; i++) {
    diff |= bufA[i] ^ bufB[i];
  }
  return diff === 0;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!env.CONTACT_RELAY_SECRET) {
      return new Response(JSON.stringify({ ok: false, error: 'Relay secret not configured' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const authHeader = request.headers.get('Authorization') || '';
    const expected = `Bearer ${env.CONTACT_RELAY_SECRET}`;
    if (!timingSafeEqual(authHeader, expected)) {
      return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON body' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const subject = typeof body.subject === 'string' ? body.subject.replace(/[\r\n]+/g, ' ').slice(0, 160) : '';
    const text = typeof body.text === 'string' ? body.text.slice(0, 8000) : '';
    const html = typeof body.html === 'string' ? body.html.slice(0, 16000) : undefined;
    const replyTo = typeof body.replyTo === 'string' ? body.replyTo.trim() : undefined;

    if (!subject || !text) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    try {
      await env.EMAIL.send({
        from: FROM_EMAIL,
        to: TO_EMAIL,
        replyTo,
        subject,
        text,
        html,
      });

      return new Response(JSON.stringify({ ok: true, message: 'Message sent.' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        (error as { code?: string }).code === 'E_RECIPIENT_PLAN_RESTRICTED'
      ) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Recipient is not a verified destination address' }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ ok: false, error: 'Failed to send email' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  },
};
