import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { validateOgRequest } from "../src/kit/validate.js";
import { fetchAsDataUri, MAX_ASSET_BYTES } from "../src/kit/assets.js";
import { getEntry } from "../src/kit/ecosystem.js";
import { buildFonts } from "../src/kit/fonts.js";
import {
  CARD_BG,
  CARD_BORDER,
  CARD_PADDING,
  CARD_RADIUS,
  CARD_SHADOW,
  FRAME_PADDING,
  MAX_OG_BYTES,
  MIN_OG_BYTES,
  OG_HEIGHT,
  OG_WIDTH,
  ORG_DEFAULT_TAGLINE,
} from "../src/kit/tokens.js";
import { framedFrame } from "../src/frames/framed.js";
import { homeTemplate } from "../src/templates/home.js";
import { detailTemplate } from "../src/templates/detail.js";
import { renderOgPng } from "../src/render.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fontsDir = path.resolve(__dirname, "../src/fonts");
const mediumBuf = fs.readFileSync(path.join(fontsDir, "PlusJakartaSans-Medium.ttf"));
const boldBuf = fs.readFileSync(path.join(fontsDir, "PlusJakartaSans-Bold.ttf"));
const fonts = buildFonts(
  mediumBuf.buffer.slice(mediumBuf.byteOffset, mediumBuf.byteOffset + mediumBuf.byteLength),
  boldBuf.buffer.slice(boldBuf.byteOffset, boldBuf.byteOffset + boldBuf.byteLength),
);

const nullLoader = async () => null;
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

describe("validateOgRequest", () => {
  it("rejects unknown product with 404", () => {
    const res = validateOgRequest("evil", "home", new URLSearchParams());
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(404);
  });

  it("rejects unknown template type with 404", () => {
    const res = validateOgRequest("ease", "banner", new URLSearchParams());
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(404);
  });

  it("rejects invalid frame with 400", () => {
    const res = validateOgRequest("ease", "home", new URLSearchParams("frame=full-bleed"));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(400);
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

  it("accepts relative image path and resolves against https://assets.satisium.com/", () => {
    const res = validateOgRequest(
      "ease",
      "home",
      new URLSearchParams("frame=split&image=ease/readme/ease-app-dark.png"),
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.frame).toBe("split");
      expect(res.value.image).toBe("https://assets.satisium.com/ease/readme/ease-app-dark.png");
    }
  });

  it("clamps overly long title and strips control chars", () => {
    const res = validateOgRequest(
      "ease",
      "detail",
      new URLSearchParams(`title=${encodeURIComponent("A\nB\t" + "X".repeat(120))}`),
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.title!.length).toBeLessThanOrEqual(80);
      expect(res.value.title).not.toMatch(/[\n\t]/);
    }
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

describe("exact reference geometry & minimalism contract", () => {
  it("framedFrame uses ONE solid color, 40px padding, 32px radius, 4px white/25 border, shadow, 64px padding", () => {
    const ease = getEntry("ease")!;
    const tree = framedFrame(ease, { type: "div", props: {} });
    const outerStyle = tree.props.style as Record<string, unknown>;
    expect(outerStyle.padding).toBe(FRAME_PADDING);
    expect(outerStyle.backgroundColor).toBe("#F2C45A");

    const inner = tree.props.children as { type: string; props: Record<string, unknown> };
    const innerStyle = inner.props.style as Record<string, unknown>;
    expect(innerStyle.backgroundColor).toBe(CARD_BG);
    expect(innerStyle.borderRadius).toBe(CARD_RADIUS);
    expect(innerStyle.border).toBe(CARD_BORDER);
    expect(innerStyle.boxShadow).toBe(CARD_SHADOW);
    expect(innerStyle.padding).toBe(CARD_PADDING);
  });

  it("homeTemplate matches exact bottom attribution & hides defaultTagline", () => {
    const easeReq = validateOgRequest("ease", "home", new URLSearchParams());
    expect(easeReq.ok).toBe(true);
    if (!easeReq.ok) return;
    const easeJson = JSON.stringify(homeTemplate(easeReq.value, null));
    expect(easeJson).toContain("Ease");
    expect(easeJson).toContain("A tool by");
    expect(easeJson).toContain("Satisium");
    expect(easeJson).not.toContain(easeReq.value.entry.defaultTagline);

    const orgReq = validateOgRequest("satisium", "home", new URLSearchParams());
    expect(orgReq.ok).toBe(true);
    if (!orgReq.ok) return;
    const orgJson = JSON.stringify(homeTemplate(orgReq.value, null));
    expect(orgJson).toContain('"Satisium"');
    expect(orgJson).not.toContain('"SATISIUM"');
    expect(orgJson).toContain(ORG_DEFAULT_TAGLINE);
  });

  it("detailTemplate omits defaultTagline and pill chips", () => {
    const req = validateOgRequest(
      "ease",
      "detail",
      new URLSearchParams("eyebrow=Tool&title=Cubic-Bezier%20Playground&meta=CSS%20linear()"),
    );
    expect(req.ok).toBe(true);
    if (!req.ok) return;
    const json = JSON.stringify(detailTemplate(req.value, null));
    expect(json).toContain("Ease");
    expect(json).toContain("Tool");
    expect(json).toContain("Cubic-Bezier Playground");
    expect(json).not.toContain(req.value.entry.defaultTagline);
    expect(json).not.toContain("999px");
  });
});

describe("renderOgPng (1200x630, > 15 KB anti-vanished-text guard, < 250 KB)", () => {
  const cases: Array<{ label: string; product: string; type: string; query: string }> = [
    { label: "satisium/home", product: "satisium", type: "home", query: "" },
    { label: "ease/home", product: "ease", type: "home", query: "" },
    { label: "ui/home", product: "ui", type: "home", query: "" },
    { label: "marketplace/home", product: "marketplace", type: "home", query: "" },
    {
      label: "ease/detail",
      product: "ease",
      type: "detail",
      query: "eyebrow=Tool&title=Cubic-Bezier%20Playground&meta=CSS%20linear()",
    },
    {
      label: "ease/editorial",
      product: "ease",
      type: "editorial",
      query: "eyebrow=Changelog&title=Ease%20v1.3%20Spring%20Physics&meta=Dec%202026",
    },
    {
      label: "ease/home (split)",
      product: "ease",
      type: "home",
      query: "frame=split&image=ease/readme/ease-app-dark.png",
    },
  ];

  for (const c of cases) {
    it(`renders ${c.label} as valid 1200x630 PNG (15 KB < size < 250 KB)`, async () => {
      const validated = validateOgRequest(c.product, c.type, new URLSearchParams(c.query));
      expect(validated.ok).toBe(true);
      if (!validated.ok) return;

      const { png } = await renderOgPng(validated.value, fonts, nullLoader);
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
