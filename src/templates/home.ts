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
  const isSplit = req.frame === "split";

  let bottom: VNode;
  if (req.tagline) {
    bottom = h(
      "div",
      {
        style: {
          color: TEXT_MUTED,
          fontSize: isSplit ? "32px" : "40px",
          fontWeight: 500,
          lineHeight: 1.2,
          letterSpacing: "-0.02em",
        },
      },
      req.tagline,
    );
  } else if (entry.id === "satisium") {
    bottom = h(
      "div",
      {
        style: {
          color: TEXT_PRIMARY,
          fontSize: isSplit ? "32px" : "42px",
          fontWeight: 500,
          lineHeight: 1.2,
          letterSpacing: "-0.02em",
        },
      },
      ORG_DEFAULT_TAGLINE,
    );
  } else {
    bottom = h(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: "12px",
        },
      },
      h(
        "span",
        {
          style: {
            color: TEXT_MUTED,
            fontSize: isSplit ? "36px" : "42px",
            fontWeight: 500,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
          },
        },
        "A tool by",
      ),
      h(
        "span",
        {
          style: {
            color: BRAND_VERMILLION,
            fontSize: isSplit ? "36px" : "42px",
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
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
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      },
    },
    brandHeader(entry, iconDataUri),
    bottom,
  );
}
