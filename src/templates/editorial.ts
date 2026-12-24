import { TEXT_MUTED, TEXT_PRIMARY, h, type VNode } from "../kit/tokens.js";
import type { ValidatedOgRequest } from "../kit/validate.js";

export function editorialTemplate(req: ValidatedOgRequest, iconDataUri: string | null): VNode {
  const { entry } = req;
  const eyebrow = req.eyebrow ?? "EDITORIAL";
  const title = req.title ?? entry.name;
  const subtitle = req.tagline ?? entry.defaultTagline;
  const meta = req.meta ?? `${entry.name} · ${entry.domain}`;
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
      { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
      h(
        "div",
        {
          style: {
            color: entry.c3Hex,
            fontSize: "20px",
            fontWeight: 700,
            letterSpacing: "0.1em",
          },
        },
        eyebrow.toUpperCase(),
      ),
      iconDataUri
        ? h("img", {
            src: iconDataUri,
            width: 44,
            height: 44,
            style: { width: "44px", height: "44px", borderRadius: "10px" },
          })
        : null,
    ),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: "18px" } },
      h(
        "div",
        {
          style: {
            color: TEXT_PRIMARY,
            fontSize: isSplit ? "46px" : "60px",
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.025em",
            maxWidth: isSplit ? "520px" : "920px",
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
            lineHeight: 1.4,
            maxWidth: isSplit ? "520px" : "860px",
          },
        },
        subtitle,
      ),
    ),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: "16px" } },
      h(
        "div",
        { style: { display: "flex", flexDirection: "row", gap: "6px", width: "180px", height: "6px" } },
        h("div", { style: { flex: "1", height: "6px", borderRadius: "999px", backgroundColor: entry.c3Hex } }),
        h("div", { style: { flex: "1", height: "6px", borderRadius: "999px", backgroundColor: entry.c2Hex } }),
        h("div", { style: { flex: "1", height: "6px", borderRadius: "999px", backgroundColor: entry.c1Hex } }),
      ),
      h(
        "div",
        {
          style: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          },
        },
        h("div", { style: { color: TEXT_MUTED, fontSize: "20px", fontWeight: 500 } }, meta),
        h("div", { style: { color: TEXT_PRIMARY, fontSize: "20px", fontWeight: 700 } }, "Satisium"),
      ),
    ),
  );
}
