import { TEXT_MUTED, TEXT_PRIMARY, h, type VNode } from "../kit/tokens.js";
import type { ValidatedOgRequest } from "../kit/validate.js";
import { getGroup } from "../kit/ecosystem.js";

export function homeTemplate(req: ValidatedOgRequest, iconDataUri: string | null): VNode {
  const { entry } = req;
  const group = getGroup(entry.group);
  const eyebrow = req.eyebrow ?? (group ? group.name.toUpperCase() : "SATISIUM");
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
      { style: { display: "flex", alignItems: "center", gap: "18px" } },
      iconDataUri
        ? h("img", {
            src: iconDataUri,
            width: 56,
            height: 56,
            style: { width: "56px", height: "56px", borderRadius: "14px" },
          })
        : h("div", {
            style: {
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              backgroundColor: entry.c3Hex,
            },
          }),
      h(
        "div",
        {
          style: {
            color: entry.c3Hex,
            fontSize: "20px",
            fontWeight: 700,
            letterSpacing: "0.08em",
          },
        },
        eyebrow,
      ),
    ),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: "18px" } },
      h(
        "div",
        {
          style: {
            color: TEXT_PRIMARY,
            fontSize: isSplit ? "56px" : "76px",
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
          },
        },
        title,
      ),
      h(
        "div",
        {
          style: {
            color: TEXT_MUTED,
            fontSize: isSplit ? "24px" : "30px",
            fontWeight: 500,
            lineHeight: 1.35,
            maxWidth: isSplit ? "520px" : "860px",
          },
        },
        tagline,
      ),
    ),
    h(
      "div",
      {
        style: {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid rgba(255,255,255,0.1)",
          paddingTop: "22px",
        },
      },
      h(
        "div",
        { style: { color: TEXT_MUTED, fontSize: "22px", fontWeight: 500 } },
        entry.domain,
      ),
      h(
        "div",
        { style: { color: TEXT_PRIMARY, fontSize: "22px", fontWeight: 700 } },
        "Satisium",
      ),
    ),
  );
}
