// Prices are decided here, never taken from the browser. Keep in sync with the storefront.
const PRODUCTS = {
  "smart-watch-active": 2490000,
  "wireless-noise-cancelling-headphones": 3850000,
  "fast-charge-power-bank": 1790000,
  "gan-wall-charger": 1250000,
  "minimal-mobile-accessories": 690000,
  "smart-home-gadget": 580000
};

const fail = (error) => Response.json({ error }, { status: 400 });
const latin = (v) => String(v ?? "").replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x06f0).replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660);

async function notify(env, text) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  try {
    const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text })
    });
    if (!response.ok) console.error("Telegram notify failed", response.status);
  } catch {
    console.error("Telegram notify failed");
  }
}

export async function onRequestPost({ request, env, waitUntil }) {
  const body = await request.json().catch(() => null);
  if (!body) return fail("درخواست نامعتبر است.");
  const name = String(body.name ?? "").trim();
  const phone = latin(body.phone).replace(/[\s-]/g, "");
  const address = String(body.address ?? "").trim();
  if (name.length < 3 || name.length > 80) return fail("نام را کامل وارد کنید.");
  if (!/^09\d{9}$/.test(phone)) return fail("شماره موبایل درست نیست.");
  if (address.length < 10 || address.length > 500) return fail("نشانی را کامل وارد کنید.");
  if (!Array.isArray(body.items) || !body.items.length || body.items.length > 30) return fail("سبد خرید نامعتبر است.");

  const items = [];
  const { results } = await env.DB.prepare("SELECT slug, price, hidden FROM overrides").all();
  const changes = new Map(results.map((r) => [r.slug, r]));
  const extra = await env.DB.prepare("SELECT slug, price FROM products WHERE hidden = 0").all();
  const prices = new Map([...Object.entries(PRODUCTS), ...extra.results.map((r) => [r.slug, r.price])]);
  const fee = await env.DB.prepare("SELECT value FROM settings WHERE key = 'shipping'").first();
  const shipping = Math.max(0, Math.trunc(Number(fee?.value) || 0));
  for (const item of body.items) {
    const slug = String(item?.slug);
    const quantity = item?.quantity;
    if (!prices.has(slug) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return fail("سبد خرید نامعتبر است.");
    if (changes.get(slug)?.hidden) return fail("یکی از کالاهای سبد دیگر موجود نیست.");
    items.push({ slug, variant: String(item.variant ?? "").slice(0, 40), quantity, price: changes.get(slug)?.price ?? prices.get(slug) });
  }
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, shipping);
  const code = "ST-" + crypto.randomUUID().slice(0, 8).toUpperCase();
  await env.DB.prepare("INSERT INTO orders (code, name, phone, address, items, total) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(code, name, phone, address, JSON.stringify(items), total).run();
  const lines = items.map((i) => `• ${i.slug} (${i.variant}) × ${i.quantity}`).join("\n");
  // The order is already saved; a Telegram problem must not fail the request.
  waitUntil(notify(env, `سفارش جدید ${code}\n${name}\n${phone}\n${address}\n\n${lines}\n\nجمع: ${total.toLocaleString("en-US")} تومان`));
  return Response.json({ code, total }, { status: 201 });
}
