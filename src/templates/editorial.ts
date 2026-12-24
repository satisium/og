import { TEXT_MUTED, TEXT_PRIMARY, h, type VNode } from "../kit/tokens.js";
import { brandHeader, getDisplayName } from "../kit/brandHeader.js";
import type { ValidatedOgRequest } from "../kit/validate.js";

export function editorialTemplate(req: ValidatedOgRequest, iconDataUri: string | null): VNode {
  const { entry } = req;
  const title = req.title ?? getDisplayName(entry);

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
    brandHeader(entry, iconDataUri, req.eyebrow),
    h(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          width: "100%",
        },
      },
      h(
        "span",
        {
          style: {
            color: TEXT_PRIMARY,
            fontSize: "52px",
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
          },
        },
        title,
      ),
      req.meta
        ? h(
            "span",
            {
              style: {
                color: TEXT_MUTED,
                fontSize: "26px",
                fontWeight: 500,
                lineHeight: 1.2,
                letterSpacing: "-0.01em",
              },
            },
            req.meta,
          )
        : null,
    ),
  );
}
