import { CARD_BG, OG_HEIGHT, OG_WIDTH, h, type VNode } from "../kit/tokens.js";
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
          padding: "12px",
          borderRadius: "28px",
        },
      },
      h(
        "div",
        {
          style: {
            width: "100%",
            height: "100%",
            display: "flex",
            backgroundColor: entry.c1Hex,
            padding: "10px",
            borderRadius: "22px",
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
              borderRadius: "16px",
              padding: "56px 64px",
            },
          },
          content,
        ),
      ),
    ),
  );
}
