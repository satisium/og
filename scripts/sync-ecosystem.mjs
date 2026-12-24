import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const ecosystemPath = path.resolve(rootDir, "../satisium-org/ontology/ecosystem.json");
const brandDir = path.resolve(rootDir, "../satisium-assets/public/brand");
const outPath = path.resolve(rootDir, "src/data/ecosystem.generated.json");

const ASSET_BASE = "https://assets.satisium.com/brand/";

const raw = JSON.parse(fs.readFileSync(ecosystemPath, "utf8"));
const existingIcons = new Set(
  fs.readdirSync(brandDir).filter((f) => f.includes("192") && f.endsWith(".png")),
);

function requireHex(hex, label) {
  if (typeof hex !== "string" || !/^#[0-9a-fA-F]{6}$/.test(hex)) {
    throw new Error(`Missing or invalid brand_color.hex for ${label}: ${String(hex)}`);
  }
  return hex.toUpperCase();
}

const orgHex = requireHex(raw.org?.brand_color?.hex, "org.satisium");
const orgIconFile = "org-satisium-192.png";
if (!existingIcons.has(orgIconFile)) {
  throw new Error(`Missing required icon: ${orgIconFile}`);
}

const org = {
  id: raw.org.id,
  name: raw.org.name,
  hex: orgHex,
  iconUrl: `${ASSET_BASE}${orgIconFile}`,
};

const groups = {};
for (const g of raw.groups || []) {
  const hex = requireHex(g.brand_color?.hex, `group.${g.id}`);
  const iconFile = `group-${g.id}-192.png`;
  const resolvedFile = existingIcons.has(iconFile) ? iconFile : orgIconFile;
  groups[g.id] = {
    id: g.id,
    name: g.name,
    hex,
    iconUrl: `${ASSET_BASE}${resolvedFile}`,
  };
}

const entries = {
  satisium: {
    id: "satisium",
    name: "Satisium",
    tier: 1,
    group: null,
    domain: "satisium.com",
    phase: "phase-1-active",
    c1Hex: orgHex,
    c2Hex: orgHex,
    c3Hex: orgHex,
    iconUrl: `${ASSET_BASE}${orgIconFile}`,
    fallbackIconUrl: `${ASSET_BASE}${orgIconFile}`,
    defaultTagline: "Design systems, motion tools, and React UI by Satisium.",
  },
};

for (const p of raw.products || []) {
  const c3Hex =
    p.id === "satisium-hub" && p.tier === 1 && p.group === "org" && p.brand_color === null
      ? orgHex
      : requireHex(p.brand_color?.hex, `product.${p.id}`);
  const groupObj = p.group && p.group !== "org" ? groups[p.group] : null;
  const c2Hex = groupObj ? groupObj.hex : orgHex;

  const productIconFile = `product-${p.id}-192.png`;
  const groupIconFile = p.group ? `group-${p.group}-192.png` : null;

  let chosenFile;
  if (existingIcons.has(productIconFile)) {
    chosenFile = productIconFile;
  } else if (p.id === "marketplace" && existingIcons.has("org-marketplace-192.png")) {
    chosenFile = "org-marketplace-192.png";
  } else if (p.id === "satisium-hub") {
    chosenFile = orgIconFile;
  } else if (groupIconFile && existingIcons.has(groupIconFile)) {
    chosenFile = groupIconFile;
  } else {
    chosenFile = orgIconFile;
  }

  const fallbackFile =
    groupIconFile && existingIcons.has(groupIconFile) ? groupIconFile : orgIconFile;

  entries[p.id] = {
    id: p.id,
    name: p.name,
    tier: p.tier ?? 3,
    group: p.group ?? null,
    domain: p.domain || "satisium.com",
    phase: p.phase || "planned",
    c1Hex: orgHex,
    c2Hex,
    c3Hex,
    iconUrl: `${ASSET_BASE}${chosenFile}`,
    fallbackIconUrl: `${ASSET_BASE}${fallbackFile}`,
    defaultTagline: p.description || "A tool by Satisium.",
  };
}

const output = {
  org,
  groups,
  entries,
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");
console.log(
  `Synced ecosystem.generated.json: ${Object.keys(groups).length} groups, ${Object.keys(entries).length} entries`,
);
