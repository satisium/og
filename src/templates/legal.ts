import {
  FONT_SIZE_LEGAL_TITLE,
  FONT_SIZE_META,
  TEXT_MUTED,
  TEXT_PRIMARY,
  h,
  type VNode,
} from "../kit/tokens.js";
import { brandHeader } from "../kit/brandHeader.js";
import type { ValidatedOgRequest } from "../kit/validate.js";

export function legalTemplate(req: ValidatedOgRequest, iconDataUri: string | null): VNode {
  const { entry } = req;
  const title = req.title ?? "Legal Notice";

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
          gap: "22px",
          width: "100%",
        },
      },
      h(
        "span",
        {
          style: {
            color: TEXT_PRIMARY,
            fontSize: FONT_SIZE_LEGAL_TITLE,
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1.08,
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
                fontSize: FONT_SIZE_META,
                fontWeight: 500,
                letterSpacing: "-0.01em",
                lineHeight: 1.2,
              },
            },
            req.meta,
          )
        : null,
    ),
  );
}
