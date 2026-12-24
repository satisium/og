import {
  CARD_BG,
  CARD_BORDER,
  CARD_PADDING,
  CARD_RADIUS,
  CARD_SHADOW,
  FRAME_PADDING,
  OG_HEIGHT,
  OG_WIDTH,
  h,
  type VNode,
} from "../kit/tokens.js";
import { getFrameColor } from "../kit/brandHeader.js";
import type { EcosystemEntry } from "../kit/ecosystem.js";

export function framedFrame(entry: EcosystemEntry, content: VNode): VNode {
  return h(
    "div",
    {
      style: {
        height: `${OG_HEIGHT}px`,
        width: `${OG_WIDTH}px`,
        display: "flex",
        backgroundColor: getFrameColor(entry),
        padding: FRAME_PADDING,
        fontFamily: "Plus Jakarta Sans",
      },
    },
    h(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flex: 1,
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
