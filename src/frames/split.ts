import {
  BORDER_SUBTLE,
  CARD_BG,
  OG_HEIGHT,
  OG_WIDTH,
  SURFACE_BG,
  TEXT_MUTED,
  h,
  type VNode,
} from "../kit/tokens.js";
import type { EcosystemEntry } from "../kit/ecosystem.js";

export function splitFrame(
  entry: EcosystemEntry,
  content: VNode,
  previewImageDataUri: string | null,
): VNode {
  const rightPanel = previewImageDataUri
    ? h(
        "div",
        {
          style: {
            width: "480px",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: SURFACE_BG,
            borderRadius: "16px",
            border: `1px solid ${BORDER_SUBTLE}`,
            overflow: "hidden",
          },
        },
        h("img", {
          src: previewImageDataUri,
          style: {
            width: "100%",
            height: "100%",
            objectFit: "cover",
          },
        }),
      )
    : h(
        "div",
        {
          style: {
            width: "480px",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: SURFACE_BG,
            borderRadius: "16px",
            border: `1px solid ${BORDER_SUBTLE}`,
            gap: "12px",
          },
        },
        h(
          "div",
          {
            style: {
              width: "56px",
              height: "6px",
              borderRadius: "999px",
              backgroundColor: entry.c3Hex,
            },
          },
        ),
        h(
          "div",
          {
            style: {
              color: TEXT_MUTED,
              fontSize: "18px",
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
        width: `${OG_WIDTH}px`,
        height: `${OG_HEIGHT}px`,
        display: "flex",
        backgroundColor: entry.c3Hex,
        padding: "16px",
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
          backgroundColor: entry.c2Hex,
          padding: "10px",
          borderRadius: "24px",
        },
      },
      h(
        "div",
        {
          style: {
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "stretch",
            backgroundColor: CARD_BG,
            borderRadius: "16px",
            padding: "40px",
            gap: "36px",
          },
        },
        h(
          "div",
          {
            style: {
              flex: "1",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "12px 0",
            },
          },
          content,
        ),
        rightPanel,
      ),
    ),
  );
}
