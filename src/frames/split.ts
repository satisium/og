import {
  CARD_BG,
  CARD_BORDER,
  CARD_RADIUS,
  CARD_SHADOW,
  FRAME_PADDING,
  OG_HEIGHT,
  OG_WIDTH,
  TEXT_MUTED,
  h,
  type VNode,
} from "../kit/tokens.js";
import { getFrameColor } from "../kit/brandHeader.js";
import type { EcosystemEntry } from "../kit/ecosystem.js";

export function splitFrame(
  entry: EcosystemEntry,
  content: VNode,
  previewImageDataUri: string | null,
): VNode {
  const rightColumn = h(
    "div",
    {
      style: {
        width: "480px",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        borderRadius: "16px",
        backgroundColor: "#121113",
      },
    },
    previewImageDataUri
      ? h("img", {
          src: previewImageDataUri,
          style: {
            width: "100%",
            height: "100%",
            objectFit: "contain",
          },
        })
      : h(
          "span",
          {
            style: {
              color: TEXT_MUTED,
              fontSize: "20px",
              fontWeight: 500,
            },
          },
          entry.domain,
        ),
  );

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
          flexDirection: "row",
          alignItems: "center",
          flex: 1,
          gap: "40px",
          borderRadius: CARD_RADIUS,
          backgroundColor: CARD_BG,
          border: CARD_BORDER,
          boxShadow: CARD_SHADOW,
          padding: "56px",
        },
      },
      h(
        "div",
        {
          style: {
            flex: 1,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          },
        },
        content,
      ),
      rightColumn,
    ),
  );
}
