import {
  CARD_BG,
  CARD_BORDER,
  CARD_PADDING,
  CARD_RADIUS,
  CARD_SHADOW,
  FRAME_PADDING,
  FRAME_PADDING_PX,
  OG_HEIGHT,
  OG_WIDTH,
  h,
  type VNode,
} from "../kit/tokens.js";
import { getFrameColor } from "../kit/brandHeader.js";
import type { EcosystemEntry } from "../kit/ecosystem.js";

const INNER_WIDTH = OG_WIDTH - FRAME_PADDING_PX * 2;
const INNER_HEIGHT = OG_HEIGHT - FRAME_PADDING_PX * 2;

export function framedFrame(entry: EcosystemEntry, content: VNode): VNode {
  return h(
    "div",
    {
      style: {
        width: `${OG_WIDTH}px`,
        height: `${OG_HEIGHT}px`,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: getFrameColor(entry),
        padding: FRAME_PADDING,
        boxSizing: "border-box",
        fontFamily: "Plus Jakarta Sans",
      },
    },
    h(
      "div",
      {
        style: {
          width: `${INNER_WIDTH}px`,
          height: `${INNER_HEIGHT}px`,
          flexShrink: 0,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          borderRadius: CARD_RADIUS,
          backgroundColor: CARD_BG,
          border: CARD_BORDER,
          boxShadow: CARD_SHADOW,
          padding: CARD_PADDING,
        },
      },
      content,
    ),
  );
}
