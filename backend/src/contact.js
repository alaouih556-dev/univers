/* Website contact / quote-request form: saves the request in the admin "Messages".
 * Uses the public key and the submit_message() database function (backend/supabase/contact.sql),
 * which is the only thing a visitor can do: the messages table itself stays closed. */
'use strict';
const { rest, ApiError } = require('./supabase');

const line = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const text = (v, n) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n);

/* 5 requests per 10 minutes and per visitor. Kept in memory (each server instance has its own count);
 * the database also limits the total. */
const WINDOW = 10 * 60 * 1000, MAX = 5, seen = new Map();
/* Only Vercel's own header is trusted, and only on Vercel: elsewhere a visitor could invent it. */
const visitor = req => (process.env.VERCEL && req.headers['x-real-ip']) || req.socket?.remoteAddress || 'unknown';
function limit(req) {
  const now = Date.now(), ip = visitor(req);
  if (seen.size > 5000) for (const [k, times] of seen) if (now - times[times.length - 1] > WINDOW) seen.delete(k);
  const recent = (seen.get(ip) || []).filter(t => now - t < WINDOW);
  if (recent.length >= MAX) throw new ApiError(429, 'Too many requests. Please try again in a few minutes.');
  seen.set(ip, [...recent, now]);
}

async function sendMessage(req, b) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) throw new ApiError(400, 'Invalid request.');
  // hidden field that people never see: an error (not a fake success), so a real customer is never misled
  if (b.extra) throw new ApiError(400, 'The request could not be sent.');
  const m = { p_name: line(b.name, 120), p_phone: line(b.phone, 40), p_email: line(b.email, 160), p_city: line(b.city, 80), p_subject: line(b.subject, 120) || 'Demande de contact' };
  const digits = m.p_phone.replace(/\D/g, '').length;
  if (m.p_name.length < 2) throw new ApiError(400, 'Enter your name.');
  if (digits < 8 || digits > 15 || !/^[0-9+(). /-]+$/.test(m.p_phone)) throw new ApiError(400, 'Enter a valid phone number.');
  if (m.p_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.p_email)) throw new ApiError(400, 'Enter a valid email address.');
  const dimensions = line(b.dimensions, 200);
  m.p_body = [dimensions && `Dimensions souhaitées : ${dimensions}`, text(b.message, 3500)].filter(Boolean).join('\n\n');

  // only the choices are sent: the database looks up names and prices and works out the totals.
  // (b.product = one product, sent by older copies of the website script still in a browser)
  const list = b.items !== undefined ? b.items : b.product ? [{ product: b.product, color: b.color, quantity: b.quantity ?? 1 }] : [];
  if (!Array.isArray(list) || list.length > 20) throw new ApiError(400, 'Choose 20 products at most.');
  m.p_items = list.map(x => {
    const product = String(x?.product ?? ''), quantity = Number(x?.quantity);
    if (product.length > 120 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(product)) throw new ApiError(409, 'A product or colour is not available.');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new ApiError(400, 'Choose quantities from 1 to 99.');
    return { product, color: line(x.color, 80), quantity };
  });

  limit(req);
  try { await rest('rpc/submit_message', { method: 'POST', body: m }); }
  catch (e) {
    if (/too_many_messages/.test(e.message)) throw new ApiError(429, 'Too many requests. Please try again in a few minutes.');
    if (/unavailable_product/.test(e.message)) throw new ApiError(409, 'A product or colour is not available.');
    if (/invalid_message/.test(e.message)) throw new ApiError(400, 'Check the information entered.');
    console.error('Contact form: message not saved:', e.message);   // never logs the visitor's details
    throw new ApiError(503, 'The request could not be sent.');
  }
  return { ok: true, items: m.p_items.length };   // the website checks that every product was received
}

module.exports = { sendMessage };
