const STATUSES = ["new", "confirmed", "sent", "done", "cancelled"];
const deny = (status, error) => Response.json({ error }, { status });
const allowed = (request, env) => Boolean(env.ADMIN_KEY) && request.headers.get("Authorization") === `Bearer ${env.ADMIN_KEY}`;

export async function onRequestGet({ request, env }) {
  if (!allowed(request, env)) return deny(401, "کلید درست نیست.");
  const orders = await env.DB.prepare("SELECT o.*, COALESCE(s.status, 'new') AS status FROM orders o LEFT JOIN order_status s ON s.code = o.code ORDER BY o.created_at DESC LIMIT 200").all();
  const products = await env.DB.prepare("SELECT * FROM overrides").all();
  return Response.json({ orders: orders.results, products: products.results });
}

export async function onRequestPost({ request, env }) {
  if (!allowed(request, env)) return deny(401, "کلید درست نیست.");
  const b = await request.json().catch(() => null);
  if (b?.type === "order" && STATUSES.includes(b.status)) {
    await env.DB.prepare("INSERT INTO order_status (code, status) VALUES (?, ?) ON CONFLICT(code) DO UPDATE SET status = excluded.status")
      .bind(String(b.code), b.status).run();
  } else if (b?.type === "product" && (b.price === null || (Number.isInteger(b.price) && b.price > 0))) {
    await env.DB.prepare("INSERT OR REPLACE INTO overrides (slug, name, price, hidden) VALUES (?, ?, ?, ?)")
      .bind(String(b.slug), String(b.name ?? "").trim().slice(0, 120) || null, b.price, b.hidden ? 1 : 0).run();
  } else return deny(400, "درخواست نامعتبر است.");
  return Response.json({ ok: true });
}
