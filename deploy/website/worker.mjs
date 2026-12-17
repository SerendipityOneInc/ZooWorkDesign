const site = 'https://serendipityoneinc.github.io/ZooWorkDesign/';
const base = '/ZooWorkDesign/';
const entries = new Set(['', 'index.html', 'components', 'components/', 'get-started', 'get-started/']);

// The browser keeps the public path, query and hash. Only fixed static URLs go upstream.
export async function serveDesign(request, load = fetch) {
  const url = new URL(request.url);
  if (url.hostname !== 'zoowork.ai' || !(url.pathname === base.slice(0, -1) || url.pathname.startsWith(base))) {
    return new Response(null, { status: 404 });
  }
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  const path = url.pathname.slice(base.length);
  const entry = entries.has(path);
  if (!entry && !/^(?:(?:assets|product-source|videos)\/.+|zooclaw-logo\.png|preview-version\.json)$/.test(path)) {
    return new Response(null, { status: 404 });
  }
  if (/%(?:25|2e|2f|5c)|\\|\/\//i.test(path) || request.headers.get('service-worker')) {
    return new Response(null, { status: 403 });
  }
  // Never forward account cookies, authorization, client query parameters or redirects.
  const upstream = await load(site + (entry ? '' : path), { method: request.method, redirect: 'manual' });
  if (!upstream.ok) return new Response(null, { status: upstream.status === 404 ? 404 : 502 });
  const headers = new Headers({
    'Content-Type': upstream.headers.get('content-type') || 'application/octet-stream',
    'Cache-Control': entry || path === 'preview-version.json' ? 'no-cache' : 'public, max-age=300',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'; worker-src 'none'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'",
  });
  return new Response(upstream.body, { headers });
}

export default { fetch: request => serveDesign(request) };
