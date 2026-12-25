import { satori, type VNode as SatoriVNode } from "@cf-wasm/satori";
import { Resvg } from "@cf-wasm/resvg";
import { OG_HEIGHT, OG_WIDTH } from "./kit/tokens.js";
import type { SatoriFontConfig } from "./kit/fonts.js";
import type { IconResolver } from "./kit/icons.js";
import type { ValidatedOgRequest } from "./kit/validate.js";
import { framedFrame } from "./frames/framed.js";
import { homeTemplate } from "./templates/home.js";
import { legalTemplate } from "./templates/legal.js";

export interface RenderResult {
  png: Uint8Array;
  svgLength: number;
}

export async function renderOgPng(
  req: ValidatedOgRequest,
  fonts: SatoriFontConfig[],
  resolveIcon: IconResolver,
): Promise<RenderResult> {
  const iconDataUri = resolveIcon(req.entry);
  const content =
    req.type === "legal"
      ? legalTemplate(req, iconDataUri)
      : homeTemplate(req, iconDataUri);

  const root = framedFrame(req.entry, content);

  const svg = await satori(root as unknown as SatoriVNode, {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts,
  });

  const resvg = await Resvg.async(svg, {
    fitTo: {
      mode: "width",
      value: OG_WIDTH,
    },
  });
  const pngData = resvg.render();
  const png = pngData.asPng();
  return { png, svgLength: svg.length };
}
