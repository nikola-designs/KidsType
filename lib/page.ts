import { COLORS } from "./palette";
import { STAMPS, type Picture } from "./art";

export type Item =
  | { kind: "char"; id: number; char: string; color: string; tilt: number }
  | { kind: "picture"; id: number; picture: Picture; quick?: boolean }
  | { kind: "stamp"; id: number; shape: number; color: string }
  | { kind: "space"; id: number }
  | { kind: "break"; id: number };

export type Point = { x: number; y: number };
export type Stroke = { color: string | null; size: number; points: Point[] };

/** One sheet of paper. Its own coordinate space keeps screen and export identical. */
export type Page = { id: string; width: number; height: number; items: Item[]; strokes: Stroke[]; at: number; reserve: number };

export type Placed = { item: Item; x: number; y: number; width: number };
export type Layout = { placed: Placed[]; caret: Point; size: number; full: boolean };

export const PAGE_HEIGHT = 900;
export const FONT = '"Grandstander Variable"';
const TOP = 84;
const BOTTOM = 150;

let counter = 0;
export const nextId = () => Date.now() * 100 + (counter++ % 100);

export const newPage = (width: number, reserve = 0): Page => ({
  id: `page-${nextId()}`, width, height: PAGE_HEIGHT, items: [], strokes: [], at: Date.now(), reserve
});

export const isBlank = (page: Page) => !page.strokes.length && !page.items.some((i) => i.kind !== "space" && i.kind !== "break");

const pick = (count: number, not = -1) => {
  const value = Math.floor(Math.random() * (not < 0 ? count : count - 1));
  return not >= 0 && value >= not ? value + 1 : value;
};

let lastColor = -1;
const nextColor = () => COLORS[(lastColor = pick(COLORS.length, lastColor))];

export const makeChar = (char: string): Item => ({
  kind: "char", id: nextId(), char, color: nextColor(), tilt: Math.round((Math.random() * 12 - 6) * 10) / 10
});
export const makeStamp = (): Item => ({ kind: "stamp", id: nextId(), shape: pick(STAMPS.length), color: nextColor() });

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
const charWidth = (char: string, size: number) => {
  let unit = widths.get(char);
  if (unit === undefined) {
    measurer ??= document.createElement("canvas").getContext("2d");
    if (!measurer) return size * 0.7;
    measurer.font = `800 100px ${FONT}, sans-serif`;
    unit = measurer.measureText(char).width / 100;
    widths.set(char, unit);
  }
  return unit * size;
};
export const forgetWidths = () => widths.clear();

/** Lays the page out in rows. `page.reserve` leaves room for the on-screen keyboard. */
export const layoutPage = (page: Page): Layout => {
  const size = Math.min(155, page.width / 4.6);
  const margin = Math.max(24, page.width * 0.055);
  const row = size * 1.06;
  const right = page.width - margin;
  const rows = Math.max(1, Math.floor((page.height - TOP - BOTTOM - page.reserve) / row));
  const gap = size * 0.03;
  const placed: Placed[] = [];
  let x = margin;
  let line = 0;
  let full = false;

  for (const item of page.items) {
    if (item.kind === "break") {
      x = margin;
      line += 1;
      continue;
    }
    if (item.kind === "space") {
      if (x > margin) x += size * 0.36;
      continue;
    }
    const width = item.kind === "char" ? charWidth(item.char, size) : item.kind === "picture" ? size * 1.02 : size * 0.6;
    if (x + width > right && x > margin) {
      x = margin;
      line += 1;
    }
    if (line >= rows) full = true;
    placed.push({ item, x: x + width / 2, y: TOP + line * row + size * 0.78, width });
    x += width + gap;
  }
  if (x + size * 0.2 > right) {
    x = margin;
    line += 1;
  }
  return { placed, caret: { x: x + size * 0.1, y: TOP + Math.min(line, rows - 1) * row + size * 0.78 }, size, full: full || line >= rows };
};

const KEY = "kids-type:pages";
const LIMIT = 24;

export const loadPages = (): Page[] => {
  try {
    const pages = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(pages) ? pages : [];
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
