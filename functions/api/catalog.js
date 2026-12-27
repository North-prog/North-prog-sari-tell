export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare("SELECT slug, name, price, hidden FROM overrides").all();
  return Response.json(results);
}
