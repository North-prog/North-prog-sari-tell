export async function onRequestGet({ env }) {
  const [changes, extra, settings] = await env.DB.batch([
    env.DB.prepare("SELECT slug, name, price, hidden FROM overrides"),
    env.DB.prepare("SELECT * FROM products WHERE hidden = 0"),
    env.DB.prepare("SELECT key, value FROM settings")
  ]);
  return Response.json({ changes: changes.results, extra: extra.results, settings: Object.fromEntries(settings.results.map((r) => [r.key, r.value])) });
}
