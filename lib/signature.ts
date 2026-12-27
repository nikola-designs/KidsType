import type { Language } from "./i18n";
import { loadFont } from "./outlines";
import type { Page } from "./page";

export type Place = "left" | "middle" | "right";
export const PLACES: Place[] = ["left", "middle", "right"];
export type Signature = { name: string; date: boolean; place: Place };
export const NAME_LENGTH = 40;
export const NO_SIGNATURE: Signature = { name: "", date: true, place: "right" };

const KEY = "kids-type:signature";
export const loadSignature = (): Signature => {
  try {
    const { name, date, place } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      name: typeof name === "string" ? name.slice(0, NAME_LENGTH) : "",
      date: typeof date === "boolean" ? date : true,
      place: PLACES.includes(place) ? place : "right"
    };
  } catch {
    return NO_SIGNATURE;
  }
};
export const storeSignature = (signature: Signature) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(signature));
  } catch {
    // Private windows may refuse storage. The signature still works until the page is closed.
  }
};

/** "Petra, 27. decembar 2026." The date is the day of the drawing, not the day it was saved. */
export const signatureText = ({ name, date }: Signature, page: Page, language: Language) =>
  [name.trim(), date && new Date(page.at).toLocaleDateString(language === "sr" ? "sr-Latn-RS" : "en-GB", { day: "numeric", month: "long", year: "numeric" })]
    .filter(Boolean).join(", ");

const FILES = ["caveat-latin-700", "caveat-latin-ext-700", "caveat-cyrillic-700"];
export const INK = "#22352a";
/** The paper's own color around the letters keeps them readable over a scribble. */
export const HALO = 9;

/** The signature as one outline in the page's coordinates, so the preview, PNG, JPEG, SVG and print are the same. */
export const signaturePath = async (text: string, place: Place, page: Page) => {
  if (!text) return "";
  const fonts = await Promise.all(FILES.map(loadFont));
  const signs = [...text].map((char) => ({ char, font: fonts.find((font) => font.charToGlyphIndex(char) > 0) ?? fonts[0] }));
  const margin = Math.max(24, page.width * 0.03);
  const room = page.width - margin * 2;
  const measure = (size: number) => signs.reduce((sum, { char, font }) => sum + font.getAdvanceWidth(char, size), 0);
  const size = Math.min(44, (44 * room) / measure(44));
  const width = measure(size);
  let x = place === "left" ? margin : place === "right" ? page.width - margin - width : (page.width - width) / 2;
  let path = "";
  for (const { char, font } of signs) {
    path += font.getPath(char, x, page.height - 32, size).toPathData(2);
    x += font.getAdvanceWidth(char, size);
  }
  return path;
};
