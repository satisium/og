import { satori, type VNode as SatoriVNode } from "@cf-wasm/satori";
import { Resvg } from "@cf-wasm/resvg";
import { OG_HEIGHT, OG_WIDTH } from "./kit/tokens.js";
import type { SatoriFontConfig } from "./kit/fonts.js";
import type { AssetLoader } from "./kit/assets.js";
import type { ValidatedOgRequest } from "./kit/validate.js";
import { framedFrame } from "./frames/framed.js";
import { splitFrame } from "./frames/split.js";
import { homeTemplate } from "./templates/home.js";
import { detailTemplate } from "./templates/detail.js";
import { editorialTemplate } from "./templates/editorial.js";

export interface RenderResult {
  png: Uint8Array;
  svgLength: number;
}

export async function renderOgPng(
  req: ValidatedOgRequest,
  fonts: SatoriFontConfig[],
  assetLoader: AssetLoader,
): Promise<RenderResult> {
  const iconDataUri =
    (await assetLoader(req.entry.iconUrl)) ??
    (req.entry.fallbackIconUrl !== req.entry.iconUrl
      ? await assetLoader(req.entry.fallbackIconUrl)
      : null);

  const previewImageDataUri =
    req.frame === "split" && req.image ? await assetLoader(req.image) : null;

  let content;
  if (req.type === "detail") {
    content = detailTemplate(req, iconDataUri);
  } else if (req.type === "editorial") {
    content = editorialTemplate(req, iconDataUri);
  } else {
    content = homeTemplate(req, iconDataUri);
  }

  const root =
    req.frame === "split"
      ? splitFrame(req.entry, content, previewImageDataUri)
      : framedFrame(req.entry, content);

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
