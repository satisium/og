import {
  CARD_BG,
  CARD_BORDER,
  CARD_PADDING,
  CARD_RADIUS,
  FRAME_PADDING,
  OG_HEIGHT,
  OG_WIDTH,
  h,
  type VNode,
} from "../kit/tokens.js";
import type { EcosystemEntry } from "../kit/ecosystem.js";

export function framedFrame(entry: EcosystemEntry, content: VNode): VNode {
  return h(
    "div",
    {
      style: {
        width: `${OG_WIDTH}px`,
        height: `${OG_HEIGHT}px`,
        display: "flex",
        backgroundColor: entry.c3Hex,
        padding: FRAME_PADDING,
        fontFamily: "Plus Jakarta Sans",
      },
    },
    h(
      "div",
      {
        style: {
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: CARD_BG,
          borderRadius: CARD_RADIUS,
          border: CARD_BORDER,
          padding: CARD_PADDING,
        },
      },
      content,
    ),
  );
}
