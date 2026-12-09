/**
 * Roldan Demolition questionnaire. Reuses the scan's guards (same-origin, rate limit,
 * Turnstile) and its Resend sender. Recipient, sender and subject are fixed here,
 * never taken from the request. Nothing is sent to the respondent.
 */
import { sameOrigin, allowRequest, verifyTurnstile, sendResend } from './handler.js';
import { fromAddress, leadRecipient, replyToAddress } from './emails.js';

const MAX_BODY = 48 * 1024;
const PHONE = /^[0-9+().\-\s]{0,40}$/;

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function line(v, max) {
  return (typeof v === 'string' ? v : '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}
function multi(v, max) {
  return (typeof v === 'string' ? v : '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\r\n?/g, '\n').trim().slice(0, max);
}
function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}
function configured(v) { return !!(v && !/placeholder/i.test(String(v))); }

export function validateRoldan(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false };
  const name = line(body.name, 80);
  const phone = line(body.phone, 40);
  if (!name || !PHONE.test(phone)) return { ok: false };
  if (!Array.isArray(body.answers) || body.answers.length < 1 || body.answers.length > 40) return { ok: false };
  let answers = body.answers.map(function (a) {
    a = a && typeof a === 'object' ? a : {};
    return {
      id: line(a.id, 12),
      section: line(a.section, 20),
      q: line(a.q, 300),
      picks: (Array.isArray(a.picks) ? a.picks : []).slice(0, 12).map(function (x) { return line(x, 160); }).filter(Boolean),
      star: line(a.star, 160),
      note: multi(a.note, 1500)
    };
  });
  answers.forEach(function (a) { if (a.star && a.picks.indexOf(a.star) === -1) a.star = ''; });
  answers = answers.filter(function (a) { return a.q; });
  if (!answers.length) return { ok: false };
  return { ok: true, value: { name, phone, peggy: body.peggy === true, answers, token: typeof body.turnstileToken === 'string' ? body.turnstileToken : '' } };
}

function pt(ms) {
  try {
    return new Date(ms).toLocaleString('en-US', { timeZone: 'America/Los_Angeles', dateStyle: 'medium', timeStyle: 'short' }) + ' PT';
  } catch (e) { return new Date(ms).toISOString(); }
}

export function buildRoldanMessage(v, now) {
  const when = pt(now);
  const sections = [];
  v.answers.forEach(function (a) {
    let s = sections.find(function (x) { return x.name === a.section; });
    if (!s) { s = { name: a.section, items: [] }; sections.push(s); }
    s.items.push(a);
  });
  const answered = v.answers.filter(function (a) { return a.picks.length || a.note; }).length;

  let html = '<p style="margin:0 0 6px;font:15px/1.5 Arial,Helvetica,sans-serif;color:#1B2738;"><b>From:</b> ' + esc(v.name) + '</p>'
    + '<p style="margin:0 0 6px;font:15px/1.5 Arial,Helvetica,sans-serif;color:#1B2738;"><b>Phone:</b> ' + esc(v.phone || 'not given') + '</p>'
    + '<p style="margin:0 0 6px;font:15px/1.5 Arial,Helvetica,sans-serif;color:#1B2738;"><b>Submitted:</b> ' + esc(when) + '</p>'
    + '<p style="margin:0 0 6px;font:15px/1.5 Arial,Helvetica,sans-serif;color:#1B2738;"><b>Answered:</b> ' + answered + ' of ' + v.answers.length + ' questions. Peggy\u2019s section: ' + (v.peggy ? 'completed' : 'skipped') + '</p>';
  let text = 'Roldan Demolition questionnaire\nFrom: ' + v.name + '\nPhone: ' + (v.phone || 'not given') + '\nSubmitted: ' + when
    + '\nAnswered: ' + answered + ' of ' + v.answers.length + ' questions. Peggy\u2019s section: ' + (v.peggy ? 'completed' : 'skipped') + '\n';

  sections.forEach(function (s) {
    const title = s.name === 'Peggy' ? 'Peggy\u2019s section' : (s.name === 'Jerry' ? 'Jerry\u2019s questions' : s.name);
    html += '<p style="margin:24px 0 10px;font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#0F766E;">' + esc(title) + '</p>';
    text += '\n== ' + title.toUpperCase() + ' ==\n';
    s.items.forEach(function (a, i) {
      const others = a.picks.filter(function (x) { return x !== a.star; });
      const picked = a.picks.length ? (a.star ? '\u2605 Most important: ' + a.star + (others.length ? '; Others: ' + others.join('; ') : '') : others.join('; ')) : '(no pick)';
      const pickedHtml = a.picks.length
        ? (a.star ? '<b style="color:#8A6100;">\u2605 Most important: ' + esc(a.star) + '</b>' + (others.length ? '<br>Others: ' + esc(others.join('; ')) : '') : esc(others.join('; ')))
        : '(no pick)';
      html += '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 10px;background:#F4F7FB;border-radius:12px;"><tr><td style="padding:12px 14px;">'
        + '<p style="margin:0 0 6px;font:700 14px/1.35 Arial,Helvetica,sans-serif;color:#0B1424;">' + (i + 1) + '. ' + esc(a.q) + '</p>'
        + '<p style="margin:0;font:14px/1.5 Arial,Helvetica,sans-serif;color:' + (a.picks.length ? '#1B2738' : '#8A97A8') + ';">' + pickedHtml + '</p>'
        + (a.note ? '<p style="margin:8px 0 0;padding:8px 10px;background:#ffffff;border-left:3px solid #377DFF;font:14px/1.5 Arial,Helvetica,sans-serif;color:#1B2738;"><b>Note:</b> ' + esc(a.note).replace(/\n/g, '<br>') + '</p>' : '')
        + '</td></tr></table>';
      text += '\n' + (i + 1) + '. ' + a.q + '\n   ' + picked + '\n' + (a.note ? '   Note: ' + a.note.replace(/\n/g, '\n   ') + '\n' : '');
    });
  });

  const doc = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Roldan questionnaire</title></head>'
    + '<body style="margin:0;padding:0;background:#E7EEF6;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#E7EEF6;padding:24px 12px;"><tr><td align="center">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #D5E0EC;">'
    + '<tr><td style="background:#0B1424;padding:22px 28px;"><p style="margin:0;font:700 13px/1 Arial,Helvetica,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#2DD4BF;">NetArmored</p>'
    + '<p style="margin:8px 0 0;font:700 22px/1.25 Arial,Helvetica,sans-serif;color:#F8FAFC;">Roldan Demolition questionnaire</p></td></tr>'
    + '<tr><td style="padding:24px 28px;">' + html + '</td></tr></table></td></tr></table></body></html>';

  return {
    from: fromAddress(),
    to: [leadRecipient()],
    reply_to: replyToAddress(),
    subject: 'Roldan questionnaire: ' + v.name,
    html: doc,
    text: text
  };
}

export async function handleRoldanSubmit(request, env, deps) {
  const fetchImpl = (deps && deps.fetch) || fetch;
  const now = (deps && deps.now) ? deps.now() : Date.now();
  env = env || {};
  if (request.method !== 'POST') return json({ ok: false, code: 'method' }, 405);
  if (!sameOrigin(request)) return json({ ok: false, code: 'origin' }, 403);
  const declared = Number(request.headers.get('content-length') || 0);
  if (declared > MAX_BODY) return json({ ok: false, code: 'too_large' }, 413);
  let raw = '';
  try { raw = await request.text(); } catch (e) { return json({ ok: false, code: 'body' }, 400); }
  if (raw.length > MAX_BODY) return json({ ok: false, code: 'too_large' }, 413);
  let body;
  try { body = JSON.parse(raw); } catch (e) { return json({ ok: false, code: 'json' }, 400); }

  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'unknown';
  if (!allowRequest(ip, now)) return json({ ok: false, code: 'rate' }, 429);
  if (body && typeof body === 'object' && typeof body.company_website === 'string' && body.company_website.trim() !== '') {
    return json({ ok: true, sent: false }, 200);
  }
  const v = validateRoldan(body);
  if (!v.ok) return json({ ok: false, code: 'validation' }, 400);
  if (!configured(env.TURNSTILE_SECRET_KEY) || !configured(env.RESEND_API_KEY)) return json({ ok: false, code: 'mailer_not_configured' }, 503);
  const ts = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, v.value.token, ip === 'unknown' ? '' : ip, fetchImpl);
  if (!ts.ok) return json({ ok: false, code: 'turnstile' }, 403);

  const msg = buildRoldanMessage(v.value, now);
  if (msg.to.length !== 1 || msg.to[0] !== 'hello@netarmored.com') return json({ ok: false, code: 'mailer' }, 500);
  try {
    const r = await sendResend(env.RESEND_API_KEY, msg, fetchImpl);
    if (!r.ok) return json({ ok: false, code: 'mailer', status: r.status }, 502);
  } catch (e) {
    return json({ ok: false, code: 'mailer' }, 502);
  }
  return json({ ok: true, sent: true }, 200);
}
