import {
  ALLOWED_FRAMES,
  ALLOWED_IMAGE_ORIGIN,
  ALLOWED_TYPES,
  type OgFrame,
  type OgType,
} from "./tokens.js";
import { getEntry, type EcosystemEntry } from "./ecosystem.js";

const RELATIVE_IMAGE_PATH_RE = /^[a-zA-Z0-9/_\-.]+\.(png|jpg|jpeg|webp)$/;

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

export function validateImagePath(
  raw: string | null,
): { ok: true; url?: string } | { ok: false; error: string } {
  if (!raw || !raw.trim()) return { ok: true };
  const trimmed = raw.trim();

  if (
    trimmed.includes("://") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/") ||
    trimmed.includes("\\") ||
    trimmed.includes("..") ||
    trimmed.toLowerCase().includes("%2e") ||
    trimmed.toLowerCase().includes("%5c") ||
    !RELATIVE_IMAGE_PATH_RE.test(trimmed)
  ) {
    return {
      ok: false,
      error: "Image must be a relative path on assets.satisium.com (e.g. ease/readme/ease-app-dark.png).",
    };
  }

  const resolved = new URL(`${ALLOWED_IMAGE_ORIGIN}/${trimmed}`);
  if (resolved.protocol !== "https:" || resolved.origin !== ALLOWED_IMAGE_ORIGIN) {
    return { ok: false, error: "Invalid resolved image origin." };
  }
  return { ok: true, url: resolved.toString() };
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

  const imgCheck = validateImagePath(searchParams.get("image"));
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
