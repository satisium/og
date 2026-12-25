import { ALLOWED_IMAGE_ORIGIN } from "./tokens.js";

const ALLOWED_CONTENT_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
export const MAX_ASSET_BYTES = 2 * 1024 * 1024;
const TIMEOUT_MS = 4000;

export type AssetLoader = (url: string) => Promise<string | null>;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export async function fetchAsDataUri(url: string): Promise<string | null> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (
    parsed.protocol !== "https:" ||
    parsed.hostname !== "assets.satisium.com" ||
    parsed.origin !== ALLOWED_IMAGE_ORIGIN ||
    parsed.port !== "" ||
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash ||
    parsed.pathname.includes("..")
  ) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(parsed.toString(), {
      signal: controller.signal,
      redirect: "manual",
      headers: { Accept: "image/png,image/jpeg,image/webp" },
    });
    if (res.status < 200 || res.status >= 300) return null;

    const rawCt = (res.headers.get("content-type") || "").split(";")[0]?.trim().toLowerCase() ?? "";
    if (!ALLOWED_CONTENT_TYPES.has(rawCt)) return null;

    const declaredLen = res.headers.get("content-length");
    if (declaredLen !== null) {
      const parsedLen = Number(declaredLen);
      if (Number.isFinite(parsedLen) && parsedLen > MAX_ASSET_BYTES) return null;
    }

    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.byteLength === 0 || buf.byteLength > MAX_ASSET_BYTES) return null;

    return `data:${rawCt};base64,${bytesToBase64(buf)}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
