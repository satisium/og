import mediumFont from "./fonts/PlusJakartaSans-Medium.ttf";
import boldFont from "./fonts/PlusJakartaSans-Bold.ttf";
import { buildFonts } from "./kit/fonts.js";
import { fetchAsDataUri } from "./kit/assets.js";
import { validateOgRequest } from "./kit/validate.js";
import { renderOgPng } from "./render.js";

const PREVIEW_URLS = [
  "/v1/satisium/home.png",
  "/v1/ease/home.png",
  "/v1/ui/home.png",
  "/v1/marketplace/home.png",
  "/v1/ease/detail.png?title=Cubic-Bezier%20Playground&meta=CSS%20linear()%20%C2%B7%20Tailwind%20v4%20%C2%B7%20GSAP",
  "/v1/ease/editorial.png?eyebrow=Changelog&title=Ease%20v1.3%20Spring%20Physics&meta=Dec%202026",
  "/v1/ui/detail.png?title=49%20Motion%20Components&meta=React%20%C2%B7%20GSAP%20%C2%B7%20R3F%20%C2%B7%20MIT",
  "/v1/ease/home.png?frame=split&image=https://assets.satisium.com/ease/readme/ease-app-dark.png",
];

function jsonResponse(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function previewHtml(): string {
  const cards = PREVIEW_URLS.map(
    (url) => `
    <figure class="card">
      <img src="${url}" alt="${url}" data-url="${url}" loading="lazy" />
      <figcaption>
        <code>${url}</code>
        <span class="meta">loading…</span>
      </figcaption>
    </figure>`,
  ).join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="robots" content="noindex,nofollow" />
  <title>Satisium OG Preview Grid</title>
  <style>
    body { margin: 0; padding: 32px; background: #090809; color: #f8f8f8; font-family: system-ui, sans-serif; }
    h1 { margin: 0 0 8px; font-size: 24px; }
    p { margin: 0 0 24px; color: #a3a3a3; font-size: 14px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(460px, 1fr)); gap: 20px; }
    .card { margin: 0; background: #121113; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; overflow: hidden; }
    .card img { display: block; width: 100%; height: auto; aspect-ratio: 1200 / 630; background: #090809; }
    figcaption { padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; font-size: 12px; }
    code { color: #e5e5e5; word-break: break-all; }
    .meta { color: #a3a3a3; }
    .ok { color: #1cb885; }
    .warn { color: #f2c45a; }
  </style>
</head>
<body>
  <h1>Satisium OG Preview Grid (v1)</h1>
  <p>Visual contact sheet for OG-DESIGN-4 sign-off. Budget: 1200x630 PNG &lt; 250 KB.</p>
  <div class="grid">${cards}</div>
  <script>
    for (const img of document.querySelectorAll('img[data-url]')) {
      const meta = img.closest('.card').querySelector('.meta');
      const url = img.dataset.url;
      fetch(url).then(async (r) => {
        const blob = await r.blob();
        const kb = (blob.size / 1024).toFixed(1);
        const dims = img.naturalWidth && img.naturalHeight ? img.naturalWidth + 'x' + img.naturalHeight : 'pending';
        const ok = blob.size < 256000;
        meta.textContent = 'HTTP ' + r.status + ' · ' + kb + ' KB (' + blob.size + ' B) · ' + dims + (ok ? ' · OK' : ' · OVER 250 KB');
        meta.className = 'meta ' + (ok && r.ok ? 'ok' : 'warn');
      }).catch((e) => { meta.textContent = 'ERR: ' + e.message; meta.className = 'meta warn'; });
    }
  </script>
</body>
</html>`;
}

export default {
  async fetch(request: Request, _env: unknown, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const { pathname, searchParams } = url;

    if (request.method !== "GET" && request.method !== "HEAD") {
      return jsonResponse(405, { error: "Method not allowed." });
    }

    if (pathname === "/health") {
      return jsonResponse(200, { ok: true, service: "og", version: "v1" });
    }

    if (pathname === "/preview") {
      return new Response(previewHtml(), {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Robots-Tag": "noindex, nofollow",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    const match = pathname.match(/^\/v1\/([a-z0-9-]+)\/([a-z0-9-]+)\.png$/);
    if (!match) {
      return jsonResponse(404, { error: "Not found." });
    }

    const [, product, type] = match;
    const validated = validateOgRequest(product, type, searchParams);
    if (!validated.ok) {
      return jsonResponse(validated.status, { error: validated.error });
    }

    const cache =
      typeof caches !== "undefined" && "default" in caches
        ? (caches as unknown as { default: Cache }).default
        : null;
    const cacheKey = new Request(url.toString(), { method: "GET" });
    if (cache) {
      const hit = await cache.match(cacheKey);
      if (hit) {
        return request.method === "HEAD"
          ? new Response(null, { status: hit.status, headers: hit.headers })
          : hit;
      }
    }

    try {
      const fonts = buildFonts(mediumFont, boldFont);
      const { png } = await renderOgPng(validated.value, fonts, fetchAsDataUri);

      const headers = {
        "Content-Type": "image/png",
        "Content-Length": String(png.byteLength),
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      };

      const fullResponse = new Response(png as unknown as BodyInit, { status: 200, headers });

      if (cache) {
        ctx.waitUntil(cache.put(cacheKey, fullResponse.clone()));
      }

      return request.method === "HEAD"
        ? new Response(null, { status: 200, headers })
        : fullResponse;
    } catch {
      return jsonResponse(500, { error: "Failed to render OG image." });
    }
  },
};
