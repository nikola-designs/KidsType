import type { Font } from "opentype.js";

const loaded = new Map<string, Promise<Font>>();

/** Font files used for drawing letters as outlines. Fetched only when needed. */
export const loadFont = (name: string) => {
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
