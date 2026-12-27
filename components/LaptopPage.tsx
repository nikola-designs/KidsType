"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { Picture } from "@/lib/art";
import type { Language } from "@/lib/i18n";
import { makeChar, type Placed } from "@/lib/page";
import { Mark } from "./Sheet";

const WIDTH = 1496;
const HEIGHT = 900;
const RED = "#e5432d", ORANGE = "#f07d13", LIME = "#5fa61a", GREEN = "#157a52", SKY = "#1793c7", BLUE = "#2a4bd0", PURPLE = "#7b2f8f", PINK = "#e8559a", BROWN = "#8a4a22", BLACK = "#23272b";

type Letter = [char: string, x: number, color: string, font: number, tilt: number, size?: number];
const row = (y: number, size: number, letters: Letter[]) => letters.map(([char, x, color, font, tilt, own]) => ({ char, x, y, size: own ?? size, color, font, tilt }));

/** What small hands leave behind: neighbouring keys, the same key twice, a number, a sign. */
const MASH: Record<Language, ReturnType<typeof row>> = {
  sr: [
    ...row(178, 150, [["J", 118, BLUE, 1, -4], ["K", 236, RED, 0, 3], ["K", 340, LIME, 2, -2, 92], ["7", 452, PURPLE, 1, 5, 200], ["Š", 742, PINK, 0, -5], ["M", 878, GREEN, 1, 2], ["?", 1012, ORANGE, 2, 6], ["H", 1126, SKY, 0, -3, 92], ["G", 1376, BROWN, 1, 4]]),
    ...row(346, 150, [["A", 112, ORANGE, 2, 4], ["S", 226, GREEN, 1, -3], ["D", 336, PINK, 0, 2, 92], ["3", 700, RED, 2, -5], ["Ž", 816, BLUE, 1, 3], ["Ž", 938, BLACK, 0, -4], ["R", 1204, PURPLE, 2, 3, 92], ["E", 1318, LIME, 1, -2]]),
    ...row(640, 150, [["8", 138, SKY, 1, -5], ["N", 1392, PURPLE, 0, 5]]),
    ...row(836, 150, [["L", 262, PURPLE, 0, 4, 92], ["L", 372, ORANGE, 1, -3], ["Đ", 494, BLUE, 2, 2], ["5", 778, GREEN, 1, -4], ["T", 884, RED, 0, 5, 92], ["Č", 1010, SKY, 2, -2], ["B", 1132, PINK, 1, 3]])
  ],
  en: [
    ...row(178, 150, [["J", 118, BLUE, 1, -4], ["K", 236, RED, 0, 3], ["K", 340, LIME, 2, -2, 92], ["7", 452, PURPLE, 1, 5, 200], ["Y", 742, PINK, 0, -5], ["M", 878, GREEN, 1, 2], ["?", 1012, ORANGE, 2, 6], ["H", 1126, SKY, 0, -3, 92], ["G", 1376, BROWN, 1, 4]]),
    ...row(346, 150, [["A", 112, ORANGE, 2, 4], ["S", 226, GREEN, 1, -3], ["D", 336, PINK, 0, 2, 92], ["3", 700, RED, 2, -5], ["W", 826, BLUE, 1, 3], ["E", 954, BLACK, 0, -4], ["R", 1204, PURPLE, 2, 3, 92], ["E", 1318, LIME, 1, -2]]),
    ...row(640, 150, [["8", 138, SKY, 1, -5], ["N", 1392, PURPLE, 0, 5]]),
    ...row(836, 150, [["L", 262, PURPLE, 0, 4, 92], ["L", 372, ORANGE, 1, -3], ["P", 494, BLUE, 2, 2], ["5", 778, GREEN, 1, -4], ["T", 884, RED, 0, 5, 92], ["C", 1010, SKY, 2, -2], ["B", 1132, PINK, 1, 3]])
  ]
};
const WORD: Record<Language, Letter[]> = {
  sr: [["P", 366, RED, 1, -3], ["A", 590, BLUE, 0, 3], ["S", 800, GREEN, 2, -2]],
  en: [["D", 362, RED, 1, -3], ["O", 594, BLUE, 0, 3], ["G", 812, GREEN, 2, -2]]
};
const SHAPES = [[600, 178, 0, RED], [1244, 178, 1, PINK], [460, 346, 2, SKY], [574, 346, 3, ORANGE], [1072, 346, 4, GREEN], [634, 836, 5, PINK]] as const;
const PICTURES: [Picture, number, number][] = [["ghost", 128, 836], ["rocket", 1316, 836]];

const PAGE = { width: WIDTH, height: HEIGHT };
export type LaptopPageHandle = { type: (key: string) => void; hop: (what: "word" | "dog") => void };

const jump = (mark: Element | null | undefined, delay = 0) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  mark?.animate(
    [{ transform: "none" }, { transform: "translateY(-34px) rotate(-7deg)", offset: 0.4 }, { transform: "scale(1.12,.86)", offset: 0.75 }, { transform: "none" }],
    { duration: 420, delay, easing: "ease-in-out" }
  );
};

/** A page of the real game on the laptop: same typefaces, colours and drawings. Keys typed on the start screen land here. */
export const LaptopPage = forwardRef<LaptopPageHandle, { language: Language; onTap: (dog: boolean) => void }>(function LaptopPage({ language, onTap }, ref) {
  const svg = useRef<SVGSVGElement>(null);
  const [typed, setTyped] = useState<Record<number, Placed["item"]>>({});
  const turn = useRef(0);

  const marks = useMemo<Placed[]>(() => {
    const mash = MASH[language].map(({ x, y, size, ...letter }, i): Placed => ({ x, y, size, item: { kind: "char", id: i + 1, ...letter } }));
    const word = WORD[language].map(([char, x, color, font, tilt], i): Placed => ({ x, y: 648, size: 298, item: { kind: "char", id: 101 + i, char, color, font, tilt } }));
    const shapes = SHAPES.map(([x, y, shape, color], i): Placed => ({ x, y, size: 150, item: { kind: "stamp", id: 201 + i, shape, color } }));
    const pictures = PICTURES.map(([picture, x, y], i): Placed => ({ x, y, size: 150, item: { kind: "picture", id: 301 + i, picture } }));
    const dog: Placed = { x: 1118, y: 660, size: 312, item: { kind: "picture", id: 104, picture: "dog" } };
    const around = [...mash, ...shapes, ...pictures].sort((a, b) => a.y - b.y || a.x - b.x);
    return [...around, ...word, dog];
  }, [language]);

  const mark = (id: number) => svg.current?.querySelector(`[data-mark="${id}"]`);

  useImperativeHandle(ref, () => ({
    // Each new letter takes the place of an older one, never of the word.
    type: (key) => {
      const count = MASH[language].length;
      const slot = 1 + ((turn.current * 11) % count);
      turn.current += 1;
      setTyped((all) => ({ ...all, [slot]: makeChar(key.toLocaleUpperCase().slice(0, 1), "m") }));
    },
    hop: (what) => (what === "word" ? [101, 102, 103, 104] : [104]).forEach((id, i) => jump(mark(id), i * 80))
  }), [language]);

  return (
    <svg className="laptop-page" ref={svg} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      {marks.map((entry, i) => {
        const own = typed[entry.item.id];
        const item = own ?? entry.item;
        // Places are as wide as an ordinary letter, so wide ones come a little smaller.
        const size = own?.kind === "char" && /[WMQЖШЩЮФ@%&]/.test(own.char) ? entry.size * 0.7 : entry.size;
        return (
          <g
            className="typed"
            key={`${language}-${entry.item.id}`}
            onClick={() => { jump(mark(item.id)); onTap(entry.item.id === 104); }}
            style={{ animationDelay: `${0.2 + i * 0.035 + (entry.item.id > 100 && entry.item.id < 105 ? 0.12 * (entry.item.id - 100) : 0)}s` }}
          >
            <Mark key={item.id} page={PAGE} placed={{ ...entry, item, size }} />
          </g>
        );
      })}
    </svg>
  );
});
