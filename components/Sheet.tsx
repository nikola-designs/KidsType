"use client";

import { memo, useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { ART, stampSvg } from "@/lib/art";
import { drawStrokes } from "@/lib/draw";
import { fontOf, layoutPage, type Page, type Placed, type Size } from "@/lib/page";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const Mark = memo(function Mark({ placed, page }: { placed: Placed; page: { width: number; height: number } }) {
  const { item, x, y, size } = placed;
  const ref = useRef<SVGGElement>(null);
  const first = useRef({ x, y, size, page });

  useLayoutEffect(() => {
    // Only marks made just now arrive with a bounce. Reopened pages stay still.
    if (!ref.current || calm() || Date.now() - item.id / 100 > 700) return;
    const start = first.current;
    if (item.kind === "picture" && item.quick) {
      ref.current.animate(
        [
          { transform: "scale(0) rotate(-30deg)", easing: "cubic-bezier(.2,.9,.3,1)" },
          { transform: "scale(1.9) rotate(10deg)", offset: 0.35, easing: "ease-in-out" },
          { transform: "scale(1.7) rotate(-8deg)", offset: 0.6, easing: "ease-in-out" },
          { transform: "scale(1) rotate(0deg)" }
        ],
        { duration: 720 }
      );
    } else if (item.kind === "picture") {
      const dx = start.page.width / 2 - start.x;
      const dy = start.page.height * 0.45 - (start.y - start.size * 0.36);
      const at = (scale: number, turn: number) => `translate(${dx}px, ${dy}px) scale(${scale}) rotate(${turn}deg)`;
      ref.current.animate(
        [
          { transform: at(0, -25), easing: "cubic-bezier(.2,.9,.3,1)" },
          { transform: at(3.7, 7), offset: 0.14, easing: "ease-in-out" },
          { transform: at(3.3, -5), offset: 0.26, easing: "ease-in-out" },
          { transform: at(3.4, 4), offset: 0.42, easing: "ease-in-out" },
          { transform: at(3.4, 0), offset: 0.62, easing: "cubic-bezier(.6,0,.2,1)" },
          { transform: "translate(0px, 0px) scale(1) rotate(0deg)" }
        ],
        { duration: 2300, delay: 260, fill: "backwards" }
      );
    } else {
      ref.current.animate(
        [
          { transform: "scale(.2, .2)", easing: "ease-out" },
          { transform: "scale(1.12, 1.24)", offset: 0.45, easing: "ease-in-out" },
          { transform: "scale(1.1, .88)", offset: 0.7, easing: "ease-in-out" },
          { transform: "scale(1, 1)" }
        ],
        { duration: 300 }
      );
    }
  }, [item]);

  if (item.kind === "space" || item.kind === "break") return null;
  const box = item.kind === "picture" ? size : size * 0.62;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="mark" data-mark={item.id} ref={ref}>
        {item.kind === "char" ? (
          <text
            fill={item.color}
            style={{ fontFamily: `${fontOf(item.font).family}, sans-serif`, fontWeight: fontOf(item.font).weight, fontSize: size }}
            textAnchor="middle"
            transform={`rotate(${item.tilt} 0 ${-size * 0.34})`}
          >
            {item.char}
          </text>
        ) : (
          <svg
            dangerouslySetInnerHTML={{ __html: item.kind === "picture" ? ART[item.picture] : stampSvg(item.shape, item.color) }}
            height={box}
            viewBox="0 0 200 200"
            width={box}
            x={-box / 2}
            y={-size * 0.36 - box / 2}
          />
        )}
      </g>
    </g>
  );
});

/** The text cursor is a small character. It jumps along as the child types. */
const Caret = ({ x, y, size, beat }: { x: number; y: number; size: number; beat: number }) => {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!beat || calm()) return;
    ref.current?.animate(
      [
        { transform: "scale(1.35, .62)" },
        { transform: "translateY(-14px) scale(.84, 1.18)", offset: 0.45 },
        { transform: "scale(1, 1)" }
      ],
      { duration: 260, easing: "ease-out" }
    );
  }, [beat]);
  const w = size * 0.23;
  const h = size * 0.74;
  return (
    <g className="caret" style={{ transform: `translate(${x + w / 2}px, ${y}px)` }}>
      <g className="caret-body" ref={ref}>
        <rect fill="#1c3226" height={h} rx={w / 2} width={w} x={-w / 2} y={-h} />
        <g className="caret-eyes">
          <circle cx={-w * 0.2} cy={-h * 0.74} fill="#fff" r={w * 0.17} />
          <circle cx={w * 0.22} cy={-h * 0.74} fill="#fff" r={w * 0.17} />
        </g>
      </g>
    </g>
  );
};

type SheetProps = { page: Page; scale: number; beat?: number; caret?: boolean; next?: Size; canvasRef?: RefObject<HTMLCanvasElement | null> };

export const Sheet = ({ page, scale, beat = 0, caret = false, next, canvasRef }: SheetProps) => {
  const own = useRef<HTMLCanvasElement>(null);
  const ref = canvasRef ?? own;
  const { placed, caret: spot } = layoutPage(page, next);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const density = scale * Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(page.width * density);
    canvas.height = Math.round(page.height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    drawStrokes(context, page.strokes);
  }, [page.id, page.strokes, page.width, page.height, scale, ref]);

  return (
    <div className="sheet" style={{ width: page.width * scale, height: page.height * scale }}>
      <svg aria-hidden viewBox={`0 0 ${page.width} ${page.height}`}>
        {caret && <Caret beat={beat} size={spot.size} x={spot.x} y={spot.y} />}
        {placed.map((entry) => (
          <Mark key={entry.item.id} page={page} placed={entry} />
        ))}
      </svg>
      <canvas ref={ref} />
    </div>
  );
};
