import { ART, stampSvg } from "./art";
import { drawStrokes } from "./draw";
import { fontOf, layoutPage, loadFonts, type Page } from "./page";
import { GROUND } from "./palette";
import { pageToSvg } from "./svg";

const svgImage = (body: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="800" height="800">${body}</svg>`
    )}`;
  });

/** Redraws a page at any size, so prints are sharp rather than a screenshot. */
export const renderPage = async (page: Page, longSide = 3200, ground = GROUND) => {
  await loadFonts();
  const scale = longSide / Math.max(page.width, page.height);
  const sheet = () => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(page.width * scale);
    canvas.height = Math.round(page.height * scale);
    const context = canvas.getContext("2d")!;
    context.scale(scale, scale);
    return { canvas, context };
  };
  const { canvas, context } = sheet();
  context.fillStyle = ground;
  context.fillRect(0, 0, page.width, page.height);

  const { placed } = layoutPage(page);
  for (const { item, x, y, size } of placed) {
    context.save();
    context.translate(x, y);
    if (item.kind === "char") {
      context.translate(0, -size * 0.34);
      context.rotate((item.tilt * Math.PI) / 180);
      const { family, weight } = fontOf(item.font);
      context.font = `${weight} ${size}px ${family}, sans-serif`;
      context.textAlign = "center";
      context.fillStyle = item.color;
      context.fillText(item.char, 0, size * 0.34);
    } else if (item.kind === "picture" || item.kind === "stamp") {
      const box = item.kind === "picture" ? size : size * 0.62;
      const image = await svgImage(item.kind === "picture" ? ART[item.picture] : stampSvg(item.shape, item.color));
      context.drawImage(image, -box / 2, -size * 0.36 - box / 2, box, box);
    }
    context.restore();
  }

  // Strokes get their own sheet, so the eraser rubs out crayon but never the letters.
  const crayon = sheet();
  drawStrokes(crayon.context, page.strokes);
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.drawImage(crayon.canvas, 0, 0);
  return canvas;
};

export type FileType = "png" | "jpeg" | "svg";

const makeFile = async (page: Page, type: FileType) => {
  if (type === "svg") return new Blob([await pageToSvg(page)], { type: "image/svg+xml" });
  const canvas = await renderPage(page);
  return new Promise<Blob | null>((done) => canvas.toBlob(done, `image/${type}`, 0.93));
};

export const downloadPage = async (page: Page, type: FileType) => {
  const blob = await makeFile(page, type);
  if (!blob) return;
  const link = document.createElement("a");
  const day = new Date(page.at).toLocaleDateString("sv-SE");
  link.href = URL.createObjectURL(blob);
  link.download = `kids-type-${day}-${page.id.slice(-4)}.${type === "jpeg" ? "jpg" : type}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
};
