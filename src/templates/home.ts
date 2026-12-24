import {
  BRAND_VERMILLION,
  ORG_DEFAULT_TAGLINE,
  TEXT_MUTED,
  TEXT_PRIMARY,
  h,
  type VNode,
} from "../kit/tokens.js";
import { brandHeader } from "../kit/brandHeader.js";
import type { ValidatedOgRequest } from "../kit/validate.js";

export function homeTemplate(req: ValidatedOgRequest, iconDataUri: string | null): VNode {
  const { entry } = req;

  let bottom: VNode;
  if (req.tagline) {
    bottom = h(
      "span",
      {
        style: {
          color: TEXT_PRIMARY,
          fontSize: "48px",
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.03em",
        },
      },
      req.tagline,
    );
  } else if (entry.id === "satisium") {
    bottom = h(
      "span",
      {
        style: {
          color: TEXT_PRIMARY,
          fontSize: "44px",
          fontWeight: 700,
          letterSpacing: "-0.03em",
          lineHeight: 1.15,
        },
      },
      ORG_DEFAULT_TAGLINE,
    );
  } else if (entry.id === "marketplace") {
    bottom = h(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "row",
          alignItems: "baseline",
          gap: "12px",
        },
      },
      h(
        "span",
        {
          style: {
            color: TEXT_MUTED,
            fontSize: "42px",
            fontWeight: 500,
            letterSpacing: "-0.02em",
            lineHeight: 1,
          },
        },
        "A marketplace by",
      ),
      h(
        "span",
        {
          style: {
            color: BRAND_VERMILLION,
            fontSize: "42px",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1,
          },
        },
        "Satisium",
      ),
    );
  } else {
    bottom = h(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "row",
          alignItems: "baseline",
          gap: "12px",
        },
      },
      h(
        "span",
        {
          style: {
            color: TEXT_MUTED,
            fontSize: "42px",
            fontWeight: 500,
            letterSpacing: "-0.02em",
            lineHeight: 1,
          },
        },
        "A tool by",
      ),
      h(
        "span",
        {
          style: {
            color: BRAND_VERMILLION,
            fontSize: "42px",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1,
          },
        },
        "Satisium",
      ),
    );
  }

  return h(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
      },
    },
    brandHeader(entry, iconDataUri),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", width: "100%" } },
      bottom,
    ),
  );
}
