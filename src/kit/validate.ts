import {
  ALLOWED_FRAMES,
  ALLOWED_IMAGE_ORIGIN,
  ALLOWED_TYPES,
  type OgFrame,
  type OgType,
} from "./tokens.js";
import { getEntry, type EcosystemEntry } from "./ecosystem.js";

const ALLOWED_IMAGE_HOSTNAME = "assets.satisium.com";
const ALLOWED_IMAGE_EXT = /\.(png|jpg|jpeg|webp)$/i;

export interface ValidatedOgRequest {
  product: string;
  entry: EcosystemEntry;
  type: OgType;
  frame: OgFrame;
  title?: string;
  tagline?: string;
  eyebrow?: string;
  meta?: string;
  image?: string;
}

export type ValidationResult =
  | { ok: true; value: ValidatedOgRequest }
  | { ok: false; status: 400 | 404; error: string };

function sanitizeText(raw: string | null, maxLen: number): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return undefined;
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen - 1).trimEnd()}…` : cleaned;
}

export function validateImageUrl(
  raw: string | null,
): { ok: true; url?: string } | { ok: false; error: string } {
  if (!raw || !raw.trim()) return { ok: true };
  const trimmed = raw.trim();

  if (
    trimmed.includes("\\") ||
    trimmed.includes("..") ||
    trimmed.toLowerCase().includes("%2e%2e") ||
    trimmed.toLowerCase().includes("%5c")
  ) {
    return { ok: false, error: "Image URL contains forbidden characters." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "Invalid image URL." };
  }

  if (parsed.protocol !== "https:") {
    return { ok: false, error: "Image URL must use https: protocol." };
  }
  if (parsed.hostname !== ALLOWED_IMAGE_HOSTNAME || parsed.origin !== ALLOWED_IMAGE_ORIGIN) {
    return { ok: false, error: `Image URL origin must be ${ALLOWED_IMAGE_ORIGIN}.` };
  }
  if (parsed.port !== "") {
    return { ok: false, error: "Image URL must not specify a custom port." };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: "Image URL must not include credentials." };
  }
  if (parsed.search || parsed.hash) {
    return { ok: false, error: "Image URL must not include query strings or fragments." };
  }
  if (parsed.pathname.includes("..") || !ALLOWED_IMAGE_EXT.test(parsed.pathname)) {
    return { ok: false, error: "Image URL must point to a .png, .jpg, .jpeg, or .webp asset." };
  }

  return { ok: true, url: parsed.toString() };
}

export function validateOgRequest(
  product: string,
  type: string,
  searchParams: URLSearchParams,
): ValidationResult {
  const entry = getEntry(product);
  if (!entry) {
    return { ok: false, status: 404, error: `Unknown product: "${product}".` };
  }

  if (!ALLOWED_TYPES.includes(type as OgType)) {
    return {
      ok: false,
      status: 404,
      error: `Unknown template type: "${type}". Allowed: ${ALLOWED_TYPES.join(", ")}.`,
    };
  }

  const rawFrame = searchParams.get("frame");
  let frame: OgFrame = "framed";
  if (rawFrame !== null && rawFrame.trim() !== "") {
    if (!ALLOWED_FRAMES.includes(rawFrame.trim() as OgFrame)) {
      return {
        ok: false,
        status: 400,
        error: `Invalid frame: "${rawFrame}". Allowed: ${ALLOWED_FRAMES.join(", ")}.`,
      };
    }
    frame = rawFrame.trim() as OgFrame;
  }

  const imgCheck = validateImageUrl(searchParams.get("image"));
  if (!imgCheck.ok) {
    return { ok: false, status: 400, error: imgCheck.error };
  }

  return {
    ok: true,
    value: {
      product,
      entry,
      type: type as OgType,
      frame,
      title: sanitizeText(searchParams.get("title"), 80),
      tagline: sanitizeText(searchParams.get("tagline"), 140),
      eyebrow: sanitizeText(searchParams.get("eyebrow"), 40),
      meta: sanitizeText(searchParams.get("meta"), 60),
      image: imgCheck.url,
    },
  };
}
