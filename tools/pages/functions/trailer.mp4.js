// Cloudflare Pages always sends a whole file; Safari plays a film only from a server that also sends parts of it. This answers for /trailer.mp4 alone.
// The page online: index.html, LICENSE and docs/trailer.mp4 side by side in a folder `site`, this folder `functions` beside it, then: wrangler pages deploy site
export const onRequest = async ({ request, env }) => {
  const part = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || ''),
    file = await env.ASSETS.fetch(new Request(request.url, { method: request.method })),
    headers = new Headers(file.headers);
  headers.set('accept-ranges', 'bytes');
  if (request.method !== 'GET' || file.status !== 200 || !part || !(part[1] || part[2])) return new Response(file.body, { status: file.status, headers });
  const all = await file.arrayBuffer(),
    size = all.byteLength,
    from = part[1] ? +part[1] : Math.max(0, size - part[2]),
    to = part[1] && part[2] ? Math.min(+part[2], size - 1) : size - 1;
  if (from > to) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
  headers.set('content-range', `bytes ${from}-${to}/${size}`);
  headers.set('content-length', to - from + 1);
  return new Response(all.slice(from, to + 1), { status: 206, headers });
};
