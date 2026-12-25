import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateOgRequest } from "../src/kit/validate.js";
import { createIconResolver } from "../src/kit/icons.js";
import { buildFonts } from "../src/kit/fonts.js";
import { MAX_OG_BYTES, MIN_OG_BYTES, OG_HEIGHT, OG_WIDTH } from "../src/kit/tokens.js";
import { renderOgPng } from "../src/render.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outRoot = process.env.OG_OUT_DIR
  ? path.resolve(process.env.OG_OUT_DIR)
  : path.join(rootDir, "dist-og");

interface ExportTarget {
  product: string;
  type: string;
  query: string;
  outPath: string;
}

// Canonical paths under satisium-assets/public/{scope}/og/v2/{name}.png
const TARGETS: ExportTarget[] = [
  { product: "ease", type: "home", query: "", outPath: "ease/og/v2/home.png" },
  {
    product: "ease",
    type: "legal",
    query: "title=Privacy%20Policy&meta=Updated%20Dec%202026",
    outPath: "ease/og/v2/privacy.png",
  },
  {
    product: "ease",
    type: "legal",
    query: "title=Terms%20of%20Service&meta=Updated%20Dec%202026",
    outPath: "ease/og/v2/terms.png",
  },
  {
    product: "ease",
    type: "legal",
    query: "title=Cookie%20Policy&meta=Updated%20Dec%202026",
    outPath: "ease/og/v2/cookies.png",
  },
  { product: "satisium", type: "home", query: "", outPath: "brand/og/v2/home.png" },
];

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function readAb(filePath: string): ArrayBuffer {
  const b = fs.readFileSync(filePath);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
}

function assertValidPng(png: Uint8Array, label: string): void {
  for (let i = 0; i < PNG_MAGIC.length; i++) {
    if (png[i] !== PNG_MAGIC[i]) throw new Error(`${label}: invalid PNG magic byte at ${i}`);
  }
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  const width = view.getUint32(16, false);
  const height = view.getUint32(20, false);
  if (width !== OG_WIDTH || height !== OG_HEIGHT) {
    throw new Error(`${label}: expected ${OG_WIDTH}x${OG_HEIGHT}, got ${width}x${height}`);
  }
  if (png.byteLength <= MIN_OG_BYTES || png.byteLength >= MAX_OG_BYTES) {
    throw new Error(`${label}: byte size ${png.byteLength} outside (${MIN_OG_BYTES}, ${MAX_OG_BYTES})`);
  }
}

async function main(): Promise<void> {
  const fontsDir = path.join(rootDir, "src/fonts");
  const brandDir = path.join(rootDir, "src/assets/brand");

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

  let totalBytes = 0;
  for (const t of TARGETS) {
    const validated = validateOgRequest(t.product, t.type, new URLSearchParams(t.query));
    if (!validated.ok) throw new Error(`${t.outPath}: ${validated.error}`);

    const { png } = await renderOgPng(validated.value, fonts, resolveIcon);
    assertValidPng(png, t.outPath);

    const dest = path.join(outRoot, t.outPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, png);
    totalBytes += png.byteLength;
    console.log(`EXPORTED ${t.outPath}: ${png.byteLength} bytes`);
  }

  console.log(`TOTAL_EXPORTED: ${TARGETS.length} files, ${totalBytes} bytes -> ${outRoot}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
