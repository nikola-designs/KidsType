import type { Font } from "opentype.js";
import { ART, stampSvg } from "./art";
import { fontOf, layoutPage, loadFonts, type Page, type Stroke } from "./page";
import { GROUND } from "./palette";

/** The same three typefaces as on screen, in the order of FONTS in page.ts. Loaded only when an SVG is saved. */
const FILES = [
  ["grandstander-latin-800", "grandstander-latin-ext-800"],
  ["alfa-slab-one-latin-400", "alfa-slab-one-latin-ext-400"],
  ["nunito-latin-900", "nunito-latin-ext-900", "nunito-cyrillic-900"]
];
const loaded = new Map<string, Promise<Font>>();
const load = (name: string) => {
  let font = loaded.get(name);
  if (!font) {
    font = Promise.all([import("opentype.js"), fetch(`/fonts/${name}-normal.woff`)]).then(async ([{ parse }, response]) => {
      if (!response.ok) throw new Error(`Missing font ${name}`);
      return parse(await response.arrayBuffer());
    });
    font.catch(() => loaded.delete(name));
    loaded.set(name, font);
  }
  return font;
};

const round = (value: number) => Math.round(value * 100) / 100;
const escape = (text: string) => text.replace(/[&<>"]/g, (sign) => `&#${sign.charCodeAt(0)};`);

/** A letter as an outline, so it looks the same everywhere, with no font installed. */
const outline = async (char: string, font: number, x: number, y: number, size: number) => {
  for (const name of FILES[font] ?? FILES[0]) {
    const face = await load(name);
    if (face.charToGlyphIndex(char) > 0) return face.getPath(char, x - face.getAdvanceWidth(char, size) / 2, y, size).toPathData(2);
  }
  return null;
};

const line = ({ points, size }: Stroke, color: string) => {
  const [first] = points;
  if (points.length === 1) return `<circle cx="${first.x}" cy="${first.y}" r="${size / 2}" fill="${color}"/>`;
  let path = `M${first.x} ${first.y}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    path += `Q${points[i].x} ${points[i].y} ${round((points[i].x + points[i + 1].x) / 2)} ${round((points[i].y + points[i + 1].y) / 2)}`;
  }
  const last = points[points.length - 1];
  return `<path d="${path}L${last.x} ${last.y}" fill="none" stroke="${color}" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round"/>`;
};

/** Crayon lines in order. An eraser line hides what was drawn before it, and nothing drawn after. */
const crayon = (page: Page) => {
  let drawn = "";
  let masks = "";
  let count = 0;
  for (let i = 0; i < page.strokes.length; i += 1) {
    const stroke = page.strokes[i];
    if (stroke.color) {
      drawn += line(stroke, stroke.color);
      continue;
    }
    let holes = "";
    while (i < page.strokes.length && !page.strokes[i].color) holes += line(page.strokes[i++], "#000");
    i -= 1;
    if (!drawn) continue;
    count += 1;
    masks += `<mask id="rub${count}" maskUnits="userSpaceOnUse" x="0" y="0" width="${round(page.width)}" height="${page.height}"><rect width="100%" height="100%" fill="#fff"/>${holes}</mask>`;
    drawn = `<g mask="url(#rub${count})">${drawn}</g>`;
  }
  return { drawn, masks };
};

export const pageToSvg = async (page: Page) => {
  await loadFonts();
  const { placed } = layoutPage(page);
  let marks = "";
  for (const { item, x, y, size } of placed) {
    if (item.kind === "char") {
      const { family, weight } = fontOf(item.font);
      const path = await outline(item.char, item.font ?? 0, x, y, size);
      const turn = `rotate(${item.tilt} ${round(x)} ${round(y - size * 0.34)})`;
      marks += path === null
        ? `<text x="${round(x)}" y="${round(y)}" text-anchor="middle" font-family='${family}, sans-serif' font-weight="${weight}" font-size="${round(size)}" fill="${item.color}" transform="${turn}">${escape(item.char)}</text>`
        : `<path d="${path}" fill="${item.color}" transform="${turn}"/>`;
    } else if (item.kind === "picture" || item.kind === "stamp") {
      const box = item.kind === "picture" ? size : size * 0.62;
      const drawing = item.kind === "picture" ? ART[item.picture] : stampSvg(item.shape, item.color);
      marks += `<g transform="translate(${round(x - box / 2)} ${round(y - size * 0.36 - box / 2)}) scale(${(box / 200).toFixed(4)})">${drawing}</g>`;
    }
  }
  const { drawn, masks } = crayon(page);
  const width = round(page.width);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${page.height}" viewBox="0 0 ${width} ${page.height}">${masks ? `<defs>${masks}</defs>` : ""}<rect width="100%" height="100%" fill="${GROUND}"/>${marks}${drawn}</svg>`;
};
