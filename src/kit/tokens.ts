export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
export const MAX_OG_BYTES = 250 * 1024;
export const MIN_OG_BYTES = 15 * 1024;

export const FRAME_PADDING_PX = 24;
export const FRAME_PADDING = `${FRAME_PADDING_PX}px`;
export const CARD_BG = "#090809";
export const CARD_RADIUS = "28px";
export const CARD_BORDER = "none";
export const CARD_SHADOW = "0 10px 24px rgba(0, 0, 0, 0.55)";
export const CARD_PADDING = "60px 64px";

export const TEXT_PRIMARY = "#f8f8f8";
export const TEXT_MUTED = "#8f8f8f";
export const HAIRLINE_DIVIDER = "rgba(255, 255, 255, 0.22)";
export const BRAND_VERMILLION = "#f2470c";
export const MARKETPLACE_OCHRE = "#DDA13A";
export const ORG_DEFAULT_HEADLINE = "Code-native design engineering tools";
export const ORG_DEFAULT_TAGLINE = "Everything is Code";

export const FONT_SIZE_HEADER = "42px";
export const FONT_SIZE_MAKER = "28px";
export const FONT_SIZE_EYEBROW = "26px";
export const FONT_SIZE_HEADLINE = "52px";
export const FONT_SIZE_ORG_HEADLINE = "48px";
export const FONT_SIZE_LEGAL_TITLE = "60px";
export const FONT_SIZE_META = "28px";

export const ALLOWED_TYPES = ["home", "legal"] as const;
export type OgType = (typeof ALLOWED_TYPES)[number];

export const ALLOWED_FRAMES = ["framed"] as const;
export type OgFrame = (typeof ALLOWED_FRAMES)[number];

export const ALLOWED_IMAGE_ORIGIN = "https://assets.satisium.com";

export type VNode = {
  type: string;
  props: Record<string, unknown> & {
    children?: VNode | string | Array<VNode | string | null | undefined>;
  };
};

export function h(
  type: string,
  props: Record<string, unknown>,
  ...children: Array<VNode | string | null | undefined>
): VNode {
  const flat = children.filter((c): c is VNode | string => c !== null && c !== undefined);
  return {
    type,
    props: {
      ...props,
      children: flat.length === 1 ? flat[0] : flat,
    },
  };
}
