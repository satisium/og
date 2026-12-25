import type { EcosystemEntry } from "./ecosystem.js";

export type IconResolver = (entry: EcosystemEntry) => string | null;

function arrayBufferToDataUri(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:image/png;base64,${btoa(binary)}`;
}

export function extractBrandFilename(url: string): string {
  const parts = url.split("/");
  return parts[parts.length - 1] ?? "";
}

export function createIconResolver(files: Record<string, ArrayBuffer>): IconResolver {
  const cache = new Map<string, string>();
  const getUri = (filename: string): string | null => {
    const cached = cache.get(filename);
    if (cached) return cached;
    const raw = files[filename];
    if (!raw) return null;
    const uri = arrayBufferToDataUri(raw);
    cache.set(filename, uri);
    return uri;
  };

  return (entry: EcosystemEntry): string | null => {
    const primary = extractBrandFilename(entry.iconUrl);
    const fallback = extractBrandFilename(entry.fallbackIconUrl);
    return getUri(primary) ?? getUri(fallback) ?? getUri("org-satisium-192.png");
  };
}
