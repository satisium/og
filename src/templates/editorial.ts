import { TEXT_MUTED, TEXT_PRIMARY, h, type VNode } from "../kit/tokens.js";
import { brandHeader, getDisplayName } from "../kit/brandHeader.js";
import type { ValidatedOgRequest } from "../kit/validate.js";

export function editorialTemplate(req: ValidatedOgRequest, iconDataUri: string | null): VNode {
  const { entry } = req;
  const isSplit = req.frame === "split";
  const title = req.title ?? getDisplayName(entry);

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
    brandHeader(entry, iconDataUri, req.eyebrow),
    h(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        },
      },
      h(
        "div",
        {
          style: {
            color: TEXT_PRIMARY,
            fontSize: isSplit ? "42px" : "52px",
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
          },
        },
        title,
      ),
      req.tagline
        ? h(
            "div",
            {
              style: {
                color: TEXT_MUTED,
                fontSize: isSplit ? "22px" : "26px",
                fontWeight: 500,
                lineHeight: 1.35,
              },
            },
            req.tagline,
          )
        : null,
      req.meta
        ? h(
            "div",
            {
              style: {
                color: TEXT_MUTED,
                fontSize: "20px",
                fontWeight: 500,
                lineHeight: 1.2,
              },
            },
            req.meta,
          )
        : null,
    ),
  );
}
