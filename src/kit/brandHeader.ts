import {
  BRAND_VERMILLION,
  FONT_SIZE_EYEBROW,
  FONT_SIZE_HEADER,
  FONT_SIZE_MAKER,
  HAIRLINE_DIVIDER,
  MARKETPLACE_OCHRE,
  ORG_DEFAULT_HEADLINE,
  TEXT_MUTED,
  TEXT_PRIMARY,
  h,
  type VNode,
} from "./tokens.js";
import type { EcosystemEntry } from "./ecosystem.js";

export function getDisplayName(entry: EcosystemEntry): string {
  if (entry.id === "satisium") return "Satisium";
  return entry.name;
}

export function getFrameColor(entry: EcosystemEntry): string {
  if (entry.id === "satisium") return BRAND_VERMILLION;
  if (entry.id === "marketplace") return MARKETPLACE_OCHRE;
  return entry.c3Hex;
}

export function getHomeHeadline(entry: EcosystemEntry): string | null {
  if (entry.id === "satisium") return ORG_DEFAULT_HEADLINE;
  if (entry.id === "marketplace") return "Templates & UI systems by design engineers";
  if (entry.id === "ease") return "Easing & spring physics playground";
  if (entry.id === "ui") return "Crafted React UI components";
  return null;
}

export function getMakerPrefix(entry: EcosystemEntry): string | null {
  if (entry.id === "satisium") return null;
  if (entry.id === "marketplace") return "A marketplace by";
  if (entry.id === "ui") return "A library by";
  return "A tool by";
}

export function brandHeader(
  entry: EcosystemEntry,
  iconDataUri: string | null,
  topRightLabel?: string,
): VNode {
  const makerPrefix = getMakerPrefix(entry);

  const logoAndName = h(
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
          fontSize: FONT_SIZE_HEADER,
          fontWeight: 700,
          letterSpacing: "-0.03em",
          lineHeight: 1,
        },
      },
      getDisplayName(entry),
    ),
  );

  const left = makerPrefix
    ? h(
        "div",
        {
          style: {
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: "24px",
          },
        },
        logoAndName,
        h("div", {
          style: {
            width: "2px",
            height: "28px",
            backgroundColor: HAIRLINE_DIVIDER,
            borderRadius: "1px",
          },
        }),
        h(
          "div",
          {
            style: {
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: "8px",
            },
          },
          h(
            "span",
            {
              style: {
                color: TEXT_MUTED,
                fontSize: FONT_SIZE_MAKER,
                fontWeight: 500,
                letterSpacing: "-0.015em",
                lineHeight: 1,
              },
            },
            makerPrefix,
          ),
          h(
            "span",
            {
              style: {
                color: BRAND_VERMILLION,
                fontSize: FONT_SIZE_MAKER,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                lineHeight: 1,
              },
            },
            "Satisium",
          ),
        ),
      )
    : logoAndName;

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
              fontSize: FONT_SIZE_EYEBROW,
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
