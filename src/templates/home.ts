import {
  FONT_SIZE_HEADLINE,
  FONT_SIZE_META,
  FONT_SIZE_ORG_HEADLINE,
  ORG_DEFAULT_TAGLINE,
  TEXT_MUTED,
  TEXT_PRIMARY,
  h,
  type VNode,
} from "../kit/tokens.js";
import { brandHeader, getDisplayName, getHomeHeadline } from "../kit/brandHeader.js";
import type { ValidatedOgRequest } from "../kit/validate.js";

export function homeTemplate(req: ValidatedOgRequest, iconDataUri: string | null): VNode {
  const { entry } = req;
  const headline = req.tagline ?? getHomeHeadline(entry) ?? getDisplayName(entry);
  const isOrg = entry.id === "satisium";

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
      {
        style: {
          display: "flex",
          flexDirection: "column",
          gap: "22px",
          width: "100%",
        },
      },
      h(
        "span",
        {
          style: {
            color: TEXT_PRIMARY,
            fontSize: isOrg ? FONT_SIZE_ORG_HEADLINE : FONT_SIZE_HEADLINE,
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1.08,
          },
        },
        headline,
      ),
      isOrg
        ? h(
            "span",
            {
              style: {
                color: TEXT_MUTED,
                fontSize: FONT_SIZE_META,
                fontWeight: 500,
                letterSpacing: "-0.01em",
                lineHeight: 1.2,
              },
            },
            ORG_DEFAULT_TAGLINE,
          )
        : null,
    ),
  );
}
