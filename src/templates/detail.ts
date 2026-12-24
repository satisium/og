import {
  BORDER_SUBTLE,
  SURFACE_BG,
  TEXT_MUTED,
  TEXT_PRIMARY,
  h,
  type VNode,
} from "../kit/tokens.js";
import type { ValidatedOgRequest } from "../kit/validate.js";

export function detailTemplate(req: ValidatedOgRequest, iconDataUri: string | null): VNode {
  const { entry } = req;
  const eyebrow = req.eyebrow ?? entry.name.toUpperCase();
  const title = req.title ?? entry.name;
  const tagline = req.tagline ?? entry.defaultTagline;
  const isSplit = req.frame === "split";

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
    h(
      "div",
      { style: { display: "flex", alignItems: "center", gap: "14px" } },
      iconDataUri
        ? h("img", {
            src: iconDataUri,
            width: 44,
            height: 44,
            style: { width: "44px", height: "44px", borderRadius: "10px" },
          })
        : h("div", {
            style: {
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              backgroundColor: entry.c3Hex,
            },
          }),
      h(
        "div",
        {
          style: {
            color: entry.c3Hex,
            fontSize: "19px",
            fontWeight: 700,
            letterSpacing: "0.08em",
          },
        },
        eyebrow,
      ),
    ),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: "16px" } },
      h(
        "div",
        {
          style: {
            color: TEXT_PRIMARY,
            fontSize: isSplit ? "48px" : "62px",
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: "-0.025em",
          },
        },
        title,
      ),
      h(
        "div",
        {
          style: {
            color: TEXT_MUTED,
            fontSize: isSplit ? "22px" : "26px",
            fontWeight: 500,
            lineHeight: 1.35,
            maxWidth: isSplit ? "520px" : "880px",
          },
        },
        tagline,
      ),
      req.meta
        ? h(
            "div",
            {
              style: {
                display: "flex",
                alignSelf: "flex-start",
                backgroundColor: SURFACE_BG,
                border: `1px solid ${BORDER_SUBTLE}`,
                borderRadius: "999px",
                padding: "8px 18px",
                color: TEXT_PRIMARY,
                fontSize: "18px",
                fontWeight: 500,
                marginTop: "6px",
              },
            },
            req.meta,
          )
        : null,
    ),
    h(
      "div",
      {
        style: {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid rgba(255,255,255,0.1)",
          paddingTop: "20px",
        },
      },
      h("div", { style: { color: TEXT_MUTED, fontSize: "20px", fontWeight: 500 } }, entry.domain),
      h("div", { style: { color: TEXT_PRIMARY, fontSize: "20px", fontWeight: 700 } }, "Satisium"),
    ),
  );
}
