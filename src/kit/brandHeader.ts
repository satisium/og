import { TEXT_MUTED, TEXT_PRIMARY, h, type VNode } from "./tokens.js";
import type { EcosystemEntry } from "./ecosystem.js";

export function getDisplayName(entry: EcosystemEntry): string {
  if (entry.id === "satisium") return "Satisium";
  return entry.name;
}

export function getFrameColor(entry: EcosystemEntry): string {
  if (entry.id === "satisium") return "#f2470c";
  if (entry.id === "marketplace") return "#DDA13A";
  return entry.c3Hex;
}

export function brandHeader(
  entry: EcosystemEntry,
  iconDataUri: string | null,
  topRightLabel?: string,
): VNode {
  const left = h(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: "20px",
      },
    },
    iconDataUri
      ? h("img", {
          src: iconDataUri,
          width: 58,
          height: 58,
          style: { width: "58px", height: "58px", borderRadius: "14px" },
        })
      : h("div", {
          style: {
            width: "58px",
            height: "58px",
            borderRadius: "14px",
            backgroundColor: getFrameColor(entry),
          },
        }),
    h(
      "span",
      {
        style: {
          color: TEXT_PRIMARY,
          fontSize: "42px",
          fontWeight: 700,
          letterSpacing: "-0.03em",
          lineHeight: 1,
        },
      },
      getDisplayName(entry),
    ),
  );

  return h(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
      },
    },
    left,
    topRightLabel
      ? h(
          "span",
          {
            style: {
              color: TEXT_MUTED,
              fontSize: "24px",
              fontWeight: 500,
              letterSpacing: "-0.01em",
              lineHeight: 1,
            },
          },
          topRightLabel,
        )
      : null,
  );
}
