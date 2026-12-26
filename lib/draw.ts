import type { Point, Stroke } from "./page";

const prepare = (context: CanvasRenderingContext2D, stroke: Stroke) => {
  context.globalCompositeOperation = stroke.color ? "source-over" : "destination-out";
  context.strokeStyle = context.fillStyle = stroke.color ?? "#000";
  context.lineWidth = stroke.size;
  context.lineCap = context.lineJoin = "round";
};

const middle = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/** Draws only the newest piece of a stroke, so long scribbles stay fast. */
export const drawTip = (context: CanvasRenderingContext2D, stroke: Stroke) => {
  const { points } = stroke;
  const n = points.length;
  context.save();
  prepare(context, stroke);
  context.beginPath();
  if (n === 1) {
    context.arc(points[0].x, points[0].y, stroke.size / 2, 0, Math.PI * 2);
    context.fill();
  } else {
    const from = n === 2 ? points[0] : middle(points[n - 3], points[n - 2]);
    const to = middle(points[n - 2], points[n - 1]);
    context.moveTo(from.x, from.y);
    context.quadraticCurveTo(points[n - 2].x, points[n - 2].y, to.x, to.y);
    context.stroke();
  }
  context.restore();
};

export const drawStrokes = (context: CanvasRenderingContext2D, strokes: Stroke[]) => {
  for (const stroke of strokes) {
    const { points } = stroke;
    context.save();
    prepare(context, stroke);
    context.beginPath();
    if (points.length === 1) {
      context.arc(points[0].x, points[0].y, stroke.size / 2, 0, Math.PI * 2);
      context.fill();
    } else {
      context.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length - 1; i += 1) {
        const to = middle(points[i], points[i + 1]);
        context.quadraticCurveTo(points[i].x, points[i].y, to.x, to.y);
      }
      const last = points[points.length - 1];
      context.lineTo(last.x, last.y);
      context.stroke();
    }
    context.restore();
  }
};
