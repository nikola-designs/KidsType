import { COLORS } from "./palette";
import { STAMPS, type Picture } from "./art";

export type Size = "s" | "m" | "l";
export const SIZES: Size[] = ["s", "m", "l"];
/** Small is 40% under the middle size, large is 40% over it. */
const SCALE: Record<Size, number> = { s: 0.6, m: 1, l: 1.4 };

export type Item =
  | { kind: "char"; id: number; char: string; color: string; tilt: number; font?: number; size?: Size }
  | { kind: "picture"; id: number; picture: Picture; quick?: boolean; size?: Size }
  | { kind: "stamp"; id: number; shape: number; color: string; size?: Size }
  | { kind: "space"; id: number }
  | { kind: "break"; id: number };

export type Point = { x: number; y: number };
export type Stroke = { color: string | null; size: number; points: Point[] };

/** One sheet of paper. Its own coordinate space keeps screen and export identical. */
export type Page = { id: string; width: number; height: number; items: Item[]; strokes: Stroke[]; at: number };

export type Placed = { item: Item; x: number; y: number; size: number };
export type Layout = { placed: Placed[]; caret: Point & { size: number }; full: boolean };

export const PAGE_HEIGHT = 900;
/** Three typefaces, picked at random letter by letter. The last one also covers Cyrillic. */
export const FONTS = [
  { family: '"Grandstander Variable"', weight: 800 },
  { family: '"Alfa Slab One"', weight: 400 },
  { family: '"Nunito Variable"', weight: 900 }
] as const;
export const fontOf = (index = 0) => FONTS[index] ?? FONTS[0];
export const loadFonts = () => Promise.all(FONTS.map(({ family, weight }) => document.fonts.load(`${weight} 100px ${family}`, "AČĐЖЂ")));
const TOP = 84;
/** On a phone the tools take two rows. */
const NARROW_TOP = 134;
const BOTTOM = 150;

let counter = 0;
export const nextId = () => Date.now() * 100 + (counter++ % 100);

export const newPage = (width: number): Page => ({
  id: `page-${nextId()}`, width, height: PAGE_HEIGHT, items: [], strokes: [], at: Date.now()
});

export const isBlank = (page: Page) => !page.strokes.length && !page.items.some((i) => i.kind !== "space" && i.kind !== "break");

const pick = (count: number, not = -1) => {
  const value = Math.floor(Math.random() * (not < 0 ? count : count - 1));
  return not >= 0 && value >= not ? value + 1 : value;
};

let lastColor = -1;
const nextColor = () => COLORS[(lastColor = pick(COLORS.length, lastColor))];

let lastFont = 0;
export const makeChar = (char: string, size: Size): Item => ({
  kind: "char", id: nextId(), char, size, font: /[\u0400-\u04ff]/.test(char) ? 2 : (lastFont = pick(FONTS.length, lastFont)), color: nextColor(), tilt: Math.round((Math.random() * 12 - 6) * 10) / 10
});
export const makeStamp = (size: Size): Item => ({ size, kind: "stamp", id: nextId(), shape: pick(STAMPS.length), color: nextColor() });

/** Letters typed since the last space, line break, picture or shape. */
export const currentRun = (items: Item[]) => {
  let run = "";
  for (let i = items.length - 1; i >= 0; i -= 1) {
    const item = items[i];
    if (item.kind !== "char") break;
    run = item.char.toLowerCase() + run;
  }
  return run;
};

let measurer: CanvasRenderingContext2D | null = null;
const widths = new Map<string, number>();
const charWidth = (char: string, font: number, size: number) => {
  const key = font + char;
  let unit = widths.get(key);
  if (unit === undefined) {
    measurer ??= document.createElement("canvas").getContext("2d");
    if (!measurer) return size * 0.7;
    const { family, weight } = fontOf(font);
    measurer.font = `${weight} 100px ${family}, sans-serif`;
    unit = measurer.measureText(char).width / 100;
    widths.set(key, unit);
  }
  return unit * size;
};
export const forgetWidths = () => widths.clear();

/**
 * Lays the page out in rows. A row is as tall as its biggest letter.
 * `next` is the size being typed now, and `reserve` is room kept free for a keyboard or an instrument.
 */
export const layoutPage = (page: Page, next: Size = "m", reserve = 0): Layout => {
  const base = Math.min(155, page.width / 4.6);
  const margin = Math.max(24, page.width * 0.055);
  const right = page.width - margin;
  const floor = page.height - BOTTOM - reserve;
  const placed: Placed[] = [];
  let row: Placed[] = [];
  let top = page.width < 600 ? NARROW_TOP : TOP;
  let x = margin;

  const tallest = () => row.reduce((most, { size }) => Math.max(most, size), 0);
  const settle = (empty = 0) => {
    const height = Math.max(tallest(), empty);
    row.forEach((entry) => { entry.y = top + height * 0.78; });
    return height;
  };
  const wrap = (empty = 0) => {
    top += settle(empty) * 1.06;
    row = [];
    x = margin;
  };

  for (const item of page.items) {
    if (item.kind === "break") {
      wrap(base * SCALE[next]);
      continue;
    }
    if (item.kind === "space") {
      if (x > margin) x += (row.at(-1)?.size ?? base) * 0.36;
      continue;
    }
    const size = base * SCALE[item.size ?? "m"];
    const width = item.kind === "char" ? charWidth(item.char, item.font ?? 0, size) : item.kind === "picture" ? size * 1.02 : size * 0.6;
    if (x + width > right && x > margin) wrap();
    const entry = { item, x: x + width / 2, y: 0, size };
    row.push(entry);
    placed.push(entry);
    x += width + size * 0.03;
  }

  const size = base * SCALE[next];
  const last = settle();
  const full = top + (last || size) > floor + 4;
  // The cursor moves to a new row when there is no room left for another letter.
  if (row.length && x + size * 0.24 > right && top + last * 1.06 + size <= floor + 4) wrap();
  const y = row.length ? top + tallest() * 0.78 : top + size * 0.78;
  return { placed, caret: { x: Math.min(x, right - size * 0.2) + size * 0.1, y, size }, full };
};

const KEY = "kids-type:pages";
/** Only the newest pages are kept. */
export const LIMIT = 5;

export const loadPages = (): Page[] => {
  try {
    const pages = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(pages) ? pages.slice(0, LIMIT) : [];
  } catch {
    return [];
  }
};

/** Keeps the newest pages. If the browser runs out of room, older ones go first. */
export const storePages = (pages: Page[]) => {
  let keep = pages.slice(0, LIMIT);
  for (;;) {
    try {
      localStorage.setItem(KEY, JSON.stringify(keep));
      return;
    } catch {
      if (!keep.length) return;
      keep = keep.slice(0, -1);
    }
  }
};
