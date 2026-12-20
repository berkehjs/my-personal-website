const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'درخواست نامعتبر است.' }, 400);
  }

  if (body.website) return json({ ok: true });

  const name = String(body.name || '').trim();
  const contact = String(body.contact || '').trim();
  const message = String(body.message || '').trim();

  if (!name || !message) return json({ error: 'نام و پیام الزامی است.' }, 400);
  if (name.length > 80 || contact.length > 120 || message.length > 2000) {
    return json({ error: 'متن بیش از حد طولانی است.' }, 400);
  }

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const ipHash = await sha256(ip + (env.IP_SALT || ''));
  const recent = await env.DB.prepare(
    "SELECT COUNT(*) AS c FROM messages WHERE ip_hash = ? AND created_at > datetime('now','-1 hour')"
  ).bind(ipHash).first();
  if (recent && recent.c >= 5) {
    return json({ error: 'تعداد پیام‌ها زیاد است. کمی بعد دوباره تلاش کن.' }, 429);
  }

  await env.DB.prepare(
    'INSERT INTO messages (name, contact, message, ip_hash) VALUES (?, ?, ?, ?)'
  ).bind(name, contact, message, ipHash).run();

  return json({ ok: true });
}
