import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { validateOgRequest } from "../src/kit/validate.js";
import { buildFonts } from "../src/kit/fonts.js";
import { MAX_OG_BYTES, OG_HEIGHT, OG_WIDTH } from "../src/kit/tokens.js";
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

describe("validateOgRequest", () => {
  it("rejects unknown product with 404", () => {
    const res = validateOgRequest("nonexistent-app", "home", new URLSearchParams());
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

  it("rejects external SSRF image URL with 400", () => {
    const res = validateOgRequest(
      "ease",
      "home",
      new URLSearchParams("image=https://evil.com/x.png"),
    );
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(400);
  });

  it("rejects http:// assets.satisium.com image URL with 400", () => {
    const res = validateOgRequest(
      "ease",
      "home",
      new URLSearchParams("image=http://assets.satisium.com/x.png"),
    );
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(400);
  });

  it("rejects path traversal image URL with 400", () => {
    const res = validateOgRequest(
      "ease",
      "home",
      new URLSearchParams("image=https://assets.satisium.com/../secret"),
    );
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(400);
  });

  it("accepts valid assets.satisium.com image URL", () => {
    const validUrl = "https://assets.satisium.com/ease/readme/ease-app-dark.png";
    const res = validateOgRequest(
      "ease",
      "home",
      new URLSearchParams(`frame=split&image=${encodeURIComponent(validUrl)}`),
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.frame).toBe("split");
      expect(res.value.image).toBe(validUrl);
    }
  });
});

describe("renderOgPng", () => {
  const cases: Array<{ label: string; product: string; type: string; query: string }> = [
    { label: "satisium/home", product: "satisium", type: "home", query: "" },
    { label: "ease/home (framed)", product: "ease", type: "home", query: "" },
    {
      label: "ease/detail",
      product: "ease",
      type: "detail",
      query: "title=Cubic-Bezier%20Playground&meta=CSS%20linear()%20%C2%B7%20GSAP",
    },
    {
      label: "ease/editorial",
      product: "ease",
      type: "editorial",
      query: "eyebrow=Changelog&title=Ease%20v1.3%20Spring%20Physics&meta=Satisium",
    },
    {
      label: "ease/home (split)",
      product: "ease",
      type: "home",
      query: "frame=split&image=https://assets.satisium.com/ease/readme/ease-app-dark.png",
    },
    { label: "ui/home", product: "ui", type: "home", query: "" },
    { label: "marketplace/home", product: "marketplace", type: "home", query: "" },
  ];

  for (const c of cases) {
    it(`renders ${c.label} as valid 1200x630 PNG under 250 KB`, async () => {
      const validated = validateOgRequest(c.product, c.type, new URLSearchParams(c.query));
      expect(validated.ok).toBe(true);
      if (!validated.ok) return;

      const { png } = await renderOgPng(validated.value, fonts, nullLoader);
      expect(Array.from(png.subarray(0, 8))).toEqual(PNG_MAGIC);

      const { width, height } = readIhdr(png);
      expect(width).toBe(OG_WIDTH);
      expect(height).toBe(OG_HEIGHT);
      expect(png.byteLength).toBeGreaterThan(5000);
      expect(png.byteLength).toBeLessThan(MAX_OG_BYTES);
    });
  }
});
