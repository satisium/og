import { TEXT_MUTED, TEXT_PRIMARY, h, type VNode } from "./tokens.js";
import type { EcosystemEntry } from "./ecosystem.js";

export function getDisplayName(entry: EcosystemEntry): string {
  return entry.id === "satisium" ? "Satisium" : entry.name;
}

export function brandHeader(
  entry: EcosystemEntry,
  iconDataUri: string | null,
  rightText?: string,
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
          style: {
            width: "58px",
            height: "58px",
            borderRadius: "14px",
          },
        })
      : h("div", {
          style: {
            width: "58px",
            height: "58px",
            borderRadius: "14px",
            backgroundColor: entry.c3Hex,
          },
        }),
    h(
      "div",
      {
        style: {
          color: TEXT_PRIMARY,
          fontSize: "42px",
          fontWeight: 700,
          letterSpacing: "-0.03em",
          lineHeight: 1.05,
        },
      },
      getDisplayName(entry),
    ),
  );

  if (!rightText) {
    return h(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
        },
      },
      left,
    );
  }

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
    h(
      "div",
      {
        style: {
          color: TEXT_MUTED,
          fontSize: "20px",
          fontWeight: 500,
          letterSpacing: "-0.01em",
        },
      },
      rightText,
    ),
  );
}
