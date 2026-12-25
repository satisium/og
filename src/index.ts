import mediumFont from "./fonts/PlusJakartaSans-Medium.ttf";
import boldFont from "./fonts/PlusJakartaSans-Bold.ttf";
import orgSatisiumPng from "./assets/brand/org-satisium-192.png";
import orgMarketplacePng from "./assets/brand/org-marketplace-192.png";
import groupPlanPng from "./assets/brand/group-plan-192.png";
import groupDesignPng from "./assets/brand/group-design-192.png";
import groupBuildPng from "./assets/brand/group-build-192.png";
import groupMarketMediaPng from "./assets/brand/group-market-media-192.png";
import groupTalentPng from "./assets/brand/group-talent-192.png";
import productEasePng from "./assets/brand/product-ease-192.png";
import productUiPng from "./assets/brand/product-ui-192.png";
import { buildFonts } from "./kit/fonts.js";
import { createIconResolver } from "./kit/icons.js";
import { validateOgRequest } from "./kit/validate.js";
import { renderOgPng } from "./render.js";

const resolveIcon = createIconResolver({
  "org-satisium-192.png": orgSatisiumPng,
  "org-marketplace-192.png": orgMarketplacePng,
  "group-plan-192.png": groupPlanPng,
  "group-design-192.png": groupDesignPng,
  "group-build-192.png": groupBuildPng,
  "group-market-media-192.png": groupMarketMediaPng,
  "group-talent-192.png": groupTalentPng,
  "product-ease-192.png": productEasePng,
  "product-ui-192.png": productUiPng,
});

interface PreviewCard {
  id: string;
  label: string;
  route: string;
  note: string;
  url: string;
}

const PREVIEW_CARDS: PreviewCard[] = [
  {
    id: "01",
    label: "Ease — brand (home)",
    route: "ease.satisium.com/",
    note: "Option A top lockup ([Ease] | A tool by Satisium) + 52px 1-line headline.",
    url: "/v1/ease/home.png",
  },
  {
    id: "02",
    label: "Ease — legal (Privacy Policy)",
    route: "ease.satisium.com/privacy",
    note: "No redundant 'Legal' badge — 60px title + 22px gap + 'Updated Dec 2026' (28px).",
    url: "/v1/ease/legal.png?title=Privacy%20Policy&meta=Updated%20Dec%202026",
  },
  {
    id: "03",
    label: "Ease — legal (Terms of Service)",
    route: "ease.satisium.com/terms",
    note: "Same unified family — distinct document title.",
    url: "/v1/ease/legal.png?title=Terms%20of%20Service&meta=Updated%20Dec%202026",
  },
  {
    id: "04",
    label: "Ease — legal (Cookie Policy)",
    route: "ease.satisium.com/cookies",
    note: "Same unified family — distinct document title.",
    url: "/v1/ease/legal.png?title=Cookie%20Policy&meta=Updated%20Dec%202026",
  },
  {
    id: "05",
    label: "Satisium Org — brand (home)",
    route: "satisium.com/",
    note: "Omits redundant '| A tool by Satisium' suffix; canon tagline kept pending final copy.",
    url: "/v1/satisium/home.png",
  },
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

function escapeHtml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function previewHtml(): string {
  const cb = Date.now();
  const rows = PREVIEW_CARDS.map((card) => {
    const busted = `${card.url}${card.url.includes("?") ? "&" : "?"}cb=${cb}`;
    return `
    <article class="item">
      <div class="visuals">
        <img class="full" src="${escapeHtml(busted)}" width="1200" height="630" alt="${escapeHtml(card.label)}" />
        <div class="mobile-wrap">
          <img class="mobile" src="${escapeHtml(busted)}" width="350" height="184" alt="350px mobile simulation" />
          <span class="m-label">350px mobile feed</span>
        </div>
      </div>
      <div class="meta-bar">
        <div class="row-top">
          <strong>${escapeHtml(card.id)} · ${escapeHtml(card.label)}</strong>
          <span class="route">${escapeHtml(card.route)}</span>
        </div>
        <div class="sub">${escapeHtml(card.note)}</div>
        <div class="tech">
          <code>${escapeHtml(card.url)}</code>
          <span class="probe" data-probe="${escapeHtml(busted)}">checking…</span>
        </div>
      </div>
    </article>`;
  }).join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="robots" content="noindex,nofollow" />
  <title>Satisium OG v1 — Ease Family Preview</title>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 28px; background: #050505; color: #f8f8f8; font-family: system-ui, -apple-system, sans-serif; }
    header { max-width: 1280px; margin: 0 auto 28px; display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 12px; }
    header h1 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em; }
    header p { margin: 0; color: #8f8f8f; font-size: 13px; }
    .list { max-width: 1280px; margin: 0 auto; display: flex; flex-direction: column; gap: 28px; }
    .item { background: #0e0d0f; border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 18px; display: flex; flex-direction: column; gap: 14px; }
    .visuals { display: grid; grid-template-columns: minmax(0, 1fr) 350px; gap: 18px; align-items: start; }
    @media (max-width: 960px) { .visuals { grid-template-columns: 1fr; } }
    img.full { display: block; width: 100%; height: auto; border-radius: 6px; background: #000; }
    .mobile-wrap { display: flex; flex-direction: column; gap: 8px; }
    img.mobile { display: block; width: 350px; max-width: 100%; height: auto; border-radius: 6px; background: #000; }
    .m-label { font-size: 11px; color: #6f6f6f; }
    .meta-bar { display: flex; flex-direction: column; gap: 6px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.08); }
    .row-top { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 8px; font-size: 14px; }
    .route { font-size: 12px; color: #f2c45a; font-weight: 600; }
    .sub { font-size: 12px; color: #a3a3a3; }
    .tech { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 2px; font-size: 12px; }
    code { color: #d4d4d4; word-break: break-all; }
    .probe { color: #8f8f8f; }
    .ok { color: #1cb885; }
    .warn { color: #f2c45a; }
  </style>
</head>
<body>
  <header>
    <h1>Satisium OG v1 — Ease Family (Option A Header · Bundled Local Icons)</h1>
    <p>PNGs are 100% pure &amp; unannotated. Unapproved types disabled. Budget: 1200×630, 15–250 KB.</p>
  </header>
  <main class="list">
${rows}
  </main>
  <script>
    for (const el of document.querySelectorAll('.probe[data-probe]')) {
      const url = el.dataset.probe;
      fetch(url).then(async (r) => {
        const blob = await r.blob();
        const kb = (blob.size / 1024).toFixed(1);
        const ok = r.ok && blob.size > 15360 && blob.size < 256000;
        el.textContent = 'HTTP ' + r.status + ' · ' + kb + ' KB (' + blob.size + ' B) · ' + (ok ? 'OK' : 'CHECK');
        el.className = 'probe ' + (ok ? 'ok' : 'warn');
      }).catch((e) => {
        el.textContent = 'ERR: ' + e.message;
        el.className = 'probe warn';
      });
    }
  </script>
</body>
</html>`;
}

export default {
  async fetch(request: Request, _env: unknown, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const { pathname, searchParams } = url;
    const isLocal = url.hostname === "127.0.0.1" || url.hostname === "localhost";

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
          "Cache-Control": "no-store",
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
      !isLocal && typeof caches !== "undefined" && "default" in caches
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
      const { png } = await renderOgPng(validated.value, fonts, resolveIcon);

      const headers = {
        "Content-Type": "image/png",
        "Content-Length": String(png.byteLength),
        "Cache-Control": isLocal
          ? "no-store"
          : "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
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
