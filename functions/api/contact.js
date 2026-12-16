// Cloudflare Pages Function: POST /api/contact
// Sends business inquiries through Resend.
// Set these in Cloudflare Pages > Settings > Variables and Secrets:
//   RESEND_API_KEY  (secret)  your Resend API key
//   CONTACT_TO      where inquiries go, e.g. partnerships@yourdomain.com
//   CONTACT_FROM    a verified Resend sender, e.g. "Orange and Blue Media <noreply@metsxmfanzone.com>"

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function onRequestPost({ request, env }) {
  let data;
  try { data = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }

  if (data.website) return json({ ok: true }); // spam trap

  const name = clean(data.name, 120);
  const company = clean(data.company, 160);
  const email = clean(data.email, 200);
  const type = clean(data.type, 40) || 'Other';
  const message = clean(data.message, 5000);

  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: 'Please fill in your name, a valid email and a message.' }, 400);
  }
  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    return json({ error: 'The contact form is not set up yet.' }, 503);
  }

  const html = `
    <h2>New ${esc(type)} inquiry</h2>
    <p><strong>Name:</strong> ${esc(name)}</p>
    <p><strong>Company:</strong> ${esc(company || '-')}</p>
    <p><strong>Email:</strong> ${esc(email)}</p>
    <p><strong>Message:</strong></p>
    <p style="white-space:pre-wrap">${esc(message)}</p>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: env.CONTACT_TO.split(',').map((s) => s.trim()),
      reply_to: email,
      subject: `[Orange and Blue Media] ${type} inquiry from ${name}${company ? ` (${company})` : ''}`,
      html,
    }),
  });

  if (!res.ok) return json({ error: 'Could not send right now. Please try again.' }, 502);
  return json({ ok: true });
}

export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
