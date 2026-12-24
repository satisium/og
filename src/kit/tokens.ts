export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
export const MAX_OG_BYTES = 250 * 1024;

export const FRAME_PADDING = "40px";
export const CARD_BG = "#090809";
export const CARD_RADIUS = "32px";
export const CARD_BORDER = "4px solid rgba(255, 255, 255, 0.25)";
export const CARD_PADDING = "64px";

export const SURFACE_BG = "#121113";
export const BORDER_SUBTLE = "rgba(255, 255, 255, 0.12)";
export const TEXT_PRIMARY = "#F8F8F8";
export const TEXT_MUTED = "#8F8F8F";
export const BRAND_VERMILLION = "#F2470C";
export const ORG_DEFAULT_TAGLINE = "Everything is Code. Context is Premium.";

export const ALLOWED_TYPES = ["home", "detail", "editorial"] as const;
export type OgType = (typeof ALLOWED_TYPES)[number];

export const ALLOWED_FRAMES = ["framed", "split"] as const;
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
