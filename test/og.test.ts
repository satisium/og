import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { validateOgRequest } from "../src/kit/validate.js";
import { fetchAsDataUri, MAX_ASSET_BYTES } from "../src/kit/assets.js";
import { createIconResolver } from "../src/kit/icons.js";
import { getEntry } from "../src/kit/ecosystem.js";
import { buildFonts } from "../src/kit/fonts.js";
import {
  CARD_BG,
  CARD_BORDER,
  CARD_PADDING,
  CARD_RADIUS,
  CARD_SHADOW,
  FONT_SIZE_LEGAL_TITLE,
  FONT_SIZE_MAKER,
  FONT_SIZE_META,
  FRAME_PADDING,
  HAIRLINE_DIVIDER,
  MAX_OG_BYTES,
  MIN_OG_BYTES,
  OG_HEIGHT,
  OG_WIDTH,
  ORG_DEFAULT_HEADLINE,
  ORG_DEFAULT_TAGLINE,
} from "../src/kit/tokens.js";
import { framedFrame } from "../src/frames/framed.js";
import { homeTemplate } from "../src/templates/home.js";
import { legalTemplate } from "../src/templates/legal.js";
import { renderOgPng } from "../src/render.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fontsDir = path.resolve(__dirname, "../src/fonts");
const brandDir = path.resolve(__dirname, "../src/assets/brand");

function readAb(filePath: string): ArrayBuffer {
  const b = fs.readFileSync(filePath);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
}

const fonts = buildFonts(
  readAb(path.join(fontsDir, "PlusJakartaSans-Medium.ttf")),
  readAb(path.join(fontsDir, "PlusJakartaSans-Bold.ttf")),
);

const iconFiles: Record<string, ArrayBuffer> = {};
for (const name of fs.readdirSync(brandDir)) {
  if (name.endsWith(".png")) {
    iconFiles[name] = readAb(path.join(brandDir, name));
  }
}
const resolveIcon = createIconResolver(iconFiles);

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function readIhdr(png: Uint8Array): { width: number; height: number } {
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  return {
    width: view.getUint32(16, false),
    height: view.getUint32(20, false),
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("validateOgRequest (strict approved-only allowlist)", () => {
  it("rejects unknown product with 404", () => {
    const res = validateOgRequest("evil", "home", new URLSearchParams());
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(404);
  });

  it("rejects unapproved/deferred types with 404", () => {
    for (const type of ["detail", "collection", "editorial", "release", "banner"]) {
      const res = validateOgRequest("ease", type, new URLSearchParams());
      expect(res.ok, `should reject ${type}`).toBe(false);
      if (!res.ok) expect(res.status).toBe(404);
    }
  });

  it("rejects unapproved frames with 400", () => {
    for (const frame of ["split", "full-bleed", "minimal"]) {
      const res = validateOgRequest("ease", "home", new URLSearchParams(`frame=${frame}`));
      expect(res.ok, `should reject ${frame}`).toBe(false);
      if (!res.ok) expect(res.status).toBe(400);
    }
  });

  it("rejects ALL full URLs, protocol-relative URLs, leading slashes, traversal, backslashes, and non-images", () => {
    const bad = [
      "https://evil.com/a.png",
      "https://assets.satisium.com/ease/readme/ease-app-dark.png",
      "https://assets.satisium.com.evil.com/a.png",
      "http://assets.satisium.com/a.png",
      "//evil.com/a.png",
      "/ease/readme/ease-app-dark.png",
      "ease/../secret.png",
      "ease/%2e%2e/secret.png",
      "ease\\readme\\a.png",
      "sponsors/manifest.json",
    ];
    for (const img of bad) {
      const res = validateOgRequest(
        "ease",
        "home",
        new URLSearchParams(`image=${encodeURIComponent(img)}`),
      );
      expect(res.ok, `should reject ${img}`).toBe(false);
      if (!res.ok) expect(res.status).toBe(400);
    }
  });

  it("clamps overly long title and strips control chars", () => {
    const res = validateOgRequest(
      "ease",
      "legal",
      new URLSearchParams(`title=${encodeURIComponent("A\nB\t" + "X".repeat(120))}`),
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.title!.length).toBeLessThanOrEqual(80);
      expect(res.value.title).not.toMatch(/[\n\t]/);
    }
  });
});

describe("bundled local brand icons", () => {
  it("resolves product, marketplace, org, and group fallback locally with zero HTTP", () => {
    expect(Object.keys(iconFiles).length).toBe(9);
    const easeUri = resolveIcon(getEntry("ease")!);
    const uiUri = resolveIcon(getEntry("ui")!);
    const chartsUri = resolveIcon(getEntry("charts")!);
    const buildGroupFallback = `data:image/png;base64,${Buffer.from(iconFiles["group-build-192.png"]).toString("base64")}`;
    expect(easeUri?.startsWith("data:image/png;base64,")).toBe(true);
    expect(uiUri?.startsWith("data:image/png;base64,")).toBe(true);
    expect(uiUri).not.toBe(buildGroupFallback);
    expect(chartsUri).toBe(buildGroupFallback);
  });
});

describe("fetchAsDataUri security guards", () => {
  it("passes redirect: manual and rejects 302 redirects", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(null, { status: 302, headers: { location: "http://169.254.169.254/latest" } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const out = await fetchAsDataUri("https://assets.satisium.com/ease/readme/ease-app-dark.png");
    expect(out).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[1]?.redirect).toBe("manual");
  });

  it("rejects responses declaring Content-Length above MAX_ASSET_BYTES", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(new Uint8Array([1, 2, 3]), {
        status: 200,
        headers: {
          "content-type": "image/png",
          "content-length": String(MAX_ASSET_BYTES + 1),
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const out = await fetchAsDataUri("https://assets.satisium.com/ease/readme/ease-app-dark.png");
    expect(out).toBeNull();
  });
});

describe("final refined geometry (24px gutter, borderless, 22px gap)", () => {
  it("framedFrame uses 24px gutter, explicit 1152x582 borderless matte card, tightened shadow", () => {
    const ease = getEntry("ease")!;
    const tree = framedFrame(ease, { type: "div", props: {} });
    const outerStyle = tree.props.style as Record<string, unknown>;
    expect(outerStyle.padding).toBe(FRAME_PADDING);
    expect(outerStyle.backgroundColor).toBe("#F2C45A");

    const inner = tree.props.children as { type: string; props: Record<string, unknown> };
    const innerStyle = inner.props.style as Record<string, unknown>;
    expect(innerStyle.width).toBe("1152px");
    expect(innerStyle.height).toBe("582px");
    expect(innerStyle.backgroundColor).toBe(CARD_BG);
    expect(innerStyle.borderRadius).toBe(CARD_RADIUS);
    expect(innerStyle.border).toBe(CARD_BORDER);
    expect(innerStyle.boxShadow).toBe(CARD_SHADOW);
    expect(innerStyle.padding).toBe(CARD_PADDING);
  });

  it("homeTemplate places hairline + 'A tool by Satisium' in header once & headline bottom-left", () => {
    const req = validateOgRequest("ease", "home", new URLSearchParams());
    expect(req.ok).toBe(true);
    if (!req.ok) return;
    const json = JSON.stringify(homeTemplate(req.value, null));
    expect(json).toContain(HAIRLINE_DIVIDER);
    expect(json).toContain(FONT_SIZE_MAKER);
    expect(json).toContain("Easing & spring physics playground");
    expect(json.match(/A tool by/g)?.length).toBe(1);
  });

  it("homeTemplate org card uses locked headline + 'Everything is Code' tagline (no 'Context is Premium')", () => {
    const req = validateOgRequest("satisium", "home", new URLSearchParams());
    expect(req.ok).toBe(true);
    if (!req.ok) return;
    const json = JSON.stringify(homeTemplate(req.value, null));
    expect(json).not.toContain("A tool by");
    expect(json).not.toContain("Context is Premium");
    expect(json).toContain(ORG_DEFAULT_HEADLINE);
    expect(json).toContain(ORG_DEFAULT_TAGLINE);
  });

  it("legalTemplate omits top-right 'Legal' label by default and uses 22px gap", () => {
    const req = validateOgRequest(
      "ease",
      "legal",
      new URLSearchParams("title=Cookie%20Policy&meta=Updated%20Dec%202026"),
    );
    expect(req.ok).toBe(true);
    if (!req.ok) return;
    const json = JSON.stringify(legalTemplate(req.value, null));
    expect(json).not.toContain('"Legal"');
    expect(json).toContain(FONT_SIZE_LEGAL_TITLE);
    expect(json).toContain(FONT_SIZE_META);
    expect(json).toContain('"gap":"22px"');
    expect(json).toContain("Cookie Policy");
    expect(json).toContain("Updated Dec 2026");
  });
});

describe("renderOgPng (bundled icons, 1200x630, 15 KB < size < 250 KB)", () => {
  const cases: Array<{ label: string; product: string; type: string; query: string }> = [
    { label: "ease/home", product: "ease", type: "home", query: "" },
    {
      label: "ease/legal (Privacy)",
      product: "ease",
      type: "legal",
      query: "title=Privacy%20Policy&meta=Updated%20Dec%202026",
    },
    {
      label: "ease/legal (Terms)",
      product: "ease",
      type: "legal",
      query: "title=Terms%20of%20Service&meta=Updated%20Dec%202026",
    },
    {
      label: "ease/legal (Cookies)",
      product: "ease",
      type: "legal",
      query: "title=Cookie%20Policy&meta=Updated%20Dec%202026",
    },
    { label: "satisium/home", product: "satisium", type: "home", query: "" },
  ];

  for (const c of cases) {
    it(`renders ${c.label} as valid 1200x630 PNG (15 KB < size < 250 KB)`, async () => {
      const validated = validateOgRequest(c.product, c.type, new URLSearchParams(c.query));
      expect(validated.ok).toBe(true);
      if (!validated.ok) return;

      const { png } = await renderOgPng(validated.value, fonts, resolveIcon);
      console.log(`PNG_SIZE ${c.label}: ${png.byteLength} bytes`);
      expect(Array.from(png.subarray(0, 8))).toEqual(PNG_MAGIC);

      const { width, height } = readIhdr(png);
      expect(width).toBe(OG_WIDTH);
      expect(height).toBe(OG_HEIGHT);
      expect(png.byteLength).toBeGreaterThan(MIN_OG_BYTES);
      expect(png.byteLength).toBeLessThan(MAX_OG_BYTES);
    });
  }
});
