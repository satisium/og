export interface SatoriFontConfig {
  name: string;
  data: ArrayBuffer;
  weight: 500 | 700;
  style: "normal";
}

export function buildFonts(medium: ArrayBuffer, bold: ArrayBuffer): SatoriFontConfig[] {
  return [
    {
      name: "Plus Jakarta Sans",
      data: medium,
      weight: 500,
      style: "normal",
    },
    {
      name: "Plus Jakarta Sans",
      data: bold,
      weight: 700,
      style: "normal",
    },
  ];
}
