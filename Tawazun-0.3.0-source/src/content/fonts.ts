// @font-face rules only work from the page's own document, not inside a shadow
// root, so we register the bundled fonts once under Tawazun-specific names that
// cannot collide with the site's fonts.
const FONTS: [family: string, file: string, weight: string, style?: string][] = [
  ["Tawazun Sans", "figtree-latin-400-normal.woff2", "400"],
  ["Tawazun Sans", "figtree-latin-600-normal.woff2", "500 600"],
  ["Tawazun Sans", "figtree-latin-700-normal.woff2", "700 900"],
  ["Tawazun Serif", "newsreader-latin-500-normal.woff2", "400 600"],
  ["Tawazun Serif", "newsreader-latin-500-italic.woff2", "400 600", "italic"],
  ["Tawazun Arabic", "amiri-arabic-400-normal.woff2", "400"]
];

export function ensureFonts(): void {
  if (document.getElementById("tawazun-fonts")) return;
  const style = document.createElement("style");
  style.id = "tawazun-fonts";
  style.textContent = FONTS.map(([family, file, weight, fontStyle = "normal"]) =>
    `@font-face{font-family:"${family}";font-weight:${weight};font-style:${fontStyle};font-display:swap;src:url("${chrome.runtime.getURL(`fonts/${file}`)}") format("woff2")}`
  ).join("");
  (document.head ?? document.documentElement).append(style);
}
