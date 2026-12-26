"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Confetti, type ConfettiHandle } from "./Confetti";
import { Crayons } from "./Crayons";
import { Keys } from "./Keys";
import { Sheet } from "./Sheet";
import { drawTip } from "@/lib/draw";
import { currentRun, isBlank, layoutPage, makeChar, makeStamp, newPage, nextId, PAGE_HEIGHT, type Item, type Page, type Stroke } from "@/lib/page";
import { COLORS } from "@/lib/palette";
import { playDraw, playErase, playKey, playPage, playWord } from "@/lib/sound";
import { findPictureWord, isFirstWord } from "@/lib/words";

const HOLD = 1200;
const MODIFIERS = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock", "AltGraph", "Fn", "OS"]);
const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const KEYS_HEIGHT = 196;

type PlaygroundProps = {
  start: Page | null;
  unlockKeys: string[];
  touch: boolean;
  onSave: (page: Page) => void;
  onUnlock: (page: Page) => void;
  onResume: () => void;
};

export const Playground = ({ start, unlockKeys, touch, onSave, onUnlock, onResume }: PlaygroundProps) => {
  const [view, setView] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const reserve = touch ? (KEYS_HEIGHT * PAGE_HEIGHT) / view.height : 0;
  const [page, setPage] = useState<Page>(() => start ?? newPage((PAGE_HEIGHT * view.width) / view.height, reserve));
  const [leaving, setLeaving] = useState<Page | null>(null);
  const [color, setColor] = useState<string | null>(COLORS[1]);
  const [beat, setBeat] = useState(0);
  const [holding, setHolding] = useState(false);
  const [paused, setPaused] = useState(false);

  const now = useRef(page);
  const confetti = useRef<ConfettiHandle>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stroke = useRef<{ pointer: number; line: Stroke; travelled: number } | null>(null);
  const holdTimer = useRef<number>(undefined);
  const wordTimer = useRef<number>(undefined);
  const praised = useRef(0);

  const scale = Math.min(view.width / page.width, view.height / page.height);

  const change = useCallback((next: Page) => {
    now.current = next;
    setPage(next);
  }, []);

  const turnPage = useCallback(
    (items: Item[] = []) => {
      const old = now.current;
      if (isBlank(old)) return;
      onSave(old);
      setLeaving(old);
      window.setTimeout(() => setLeaving((page) => (page?.id === old.id ? null : page)), 620);
      const fresh = newPage((PAGE_HEIGHT * window.innerWidth) / window.innerHeight, old.reserve);
      change({ ...fresh, items });
      playPage();
    },
    [change, onSave]
  );

  const hop = (ids: number[]) =>
    ids.forEach((id, i) =>
      document.querySelector(`.live [data-mark="${id}"]`)?.animate(
        [{ transform: "none" }, { transform: "translateY(-34px) rotate(-7deg)", offset: 0.4 }, { transform: "scale(1.12,.86)", offset: 0.75 }, { transform: "none" }],
        { duration: 420, delay: 60 * i, easing: "ease-in-out" }
      )
    );

  const celebrate = useCallback((word: string, items: Item[], big: boolean) => {
    playWord(word, true);
    const letters = items.filter((item) => item.kind === "char").slice(-word.length);
    requestAnimationFrame(() => hop(letters.map((item) => item.id)));
    const { innerWidth: w, innerHeight: h } = window;
    if (big) window.setTimeout(() => confetti.current?.burst(w / 2, h * 0.45, 130), 420);
    else {
      const last = document.querySelector(`.live [data-mark="${letters.at(-1)?.id}"]`)?.getBoundingClientRect();
      confetti.current?.burst(last ? last.x : w / 2, last ? last.y : h / 2, 46);
    }
  }, []);

  /** A finished first word gets confetti: after space, Enter, or a short pause. */
  const checkFirstWord = useCallback(() => {
    const { items } = now.current;
    const last = items.at(-1);
    const run = currentRun(items);
    if (last && last.id !== praised.current && isFirstWord(run)) {
      praised.current = last.id;
      celebrate(run, items, false);
    }
  }, [celebrate]);

  const add = useCallback(
    (item: Item) => {
      const next = { ...now.current, items: [...now.current.items, item], at: Date.now() };
      if (layoutPage(next).full) turnPage(item.kind === "break" || item.kind === "space" ? [] : [item]);
      else change(next);
    },
    [change, turnPage]
  );

  const press = useCallback(
    (key: string) => {
      window.clearTimeout(wordTimer.current);
      setBeat((value) => value + 1);
      const { items } = now.current;
      const last = items.at(-1);

      if (key === "Backspace" || key === "Delete") {
        playErase();
        if (last) change({ ...now.current, items: items.slice(0, -1) });
        return;
      }
      playKey();
      if (MODIFIERS.has(key)) return;
      if (key === " " || key === "Enter") {
        checkFirstWord();
        if (last && last.kind !== "break" && !(key === " " && last.kind === "space")) add({ kind: key === " " ? "space" : "break", id: nextId() });
        return;
      }
      if ([...key].length > 1) {
        add(makeStamp());
        return;
      }
      const upper = key.toLocaleUpperCase();
      add(makeChar([...upper].length === 1 ? upper : key));
      const word = findPictureWord(currentRun(now.current.items));
      if (word) {
        const written = now.current.items;
        add({ kind: "picture", id: nextId(), picture: word.picture });
        celebrate(word.word, written, true);
      } else {
        wordTimer.current = window.setTimeout(checkFirstWord, 1100);
      }
    },
    [add, celebrate, change, checkFirstWord]
  );

  const release = useCallback(() => {
    window.clearTimeout(holdTimer.current);
    setHolding(false);
  }, []);

  const hold = useCallback(() => {
    window.clearTimeout(holdTimer.current);
    setHolding(true);
    holdTimer.current = window.setTimeout(() => {
      setHolding(false);
      onUnlock(now.current);
    }, HOLD);
  }, [onUnlock]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      if (event.code === "KeyU" && event.shiftKey && (event.ctrlKey || event.metaKey)) {
        hold();
        return;
      }
      if (!document.fullscreenElement && paused) {
        if (event.key === "Escape") return;
        onResume();
        setPaused(false);
      }
      // Shortcuts such as Ctrl + C only make a sound.
      press((event.ctrlKey || event.metaKey) && !event.altKey ? "Control" : event.key);
    };
    const up = (event: KeyboardEvent) => {
      event.preventDefault();
      if (event.code === "KeyU" || MODIFIERS.has(event.key)) release();
    };
    const stop = (event: Event) => event.preventDefault();
    const leave = (event: BeforeUnloadEvent) => event.preventDefault();
    const screen = () => setPaused(!document.fullscreenElement);
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    window.addEventListener("blur", release);
    window.addEventListener("wheel", stop, { passive: false });
    window.addEventListener("contextmenu", stop);
    window.addEventListener("beforeunload", leave);
    document.addEventListener("fullscreenchange", screen);
    return () => {
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("keyup", up, true);
      window.removeEventListener("blur", release);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("contextmenu", stop);
      window.removeEventListener("beforeunload", leave);
      document.removeEventListener("fullscreenchange", screen);
    };
  }, [hold, onResume, paused, press, release]);

  useEffect(() => () => {
    window.clearTimeout(holdTimer.current);
    window.clearTimeout(wordTimer.current);
  }, []);

  useEffect(() => {
    const resize = () => {
      const next = { width: window.innerWidth, height: window.innerHeight };
      setView(next);
      // An empty page takes the new screen shape. A used one keeps its own.
      if (isBlank(now.current)) change(newPage((PAGE_HEIGHT * next.width) / next.height, touch ? (KEYS_HEIGHT * PAGE_HEIGHT) / next.height : 0));
    };
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [change, touch]);

  useEffect(() => {
    if (isBlank(page)) return;
    const timer = window.setTimeout(() => onSave(page), 600);
    return () => window.clearTimeout(timer);
  }, [onSave, page]);

  const point = (event: ReactPointerEvent) => {
    const box = canvas.current!.getBoundingClientRect();
    return { x: Math.round(((event.clientX - box.x) / scale) * 10) / 10, y: Math.round(((event.clientY - box.y) / scale) * 10) / 10 };
  };

  const drawStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (stroke.current || !canvas.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const line: Stroke = { color, size: color ? 15 : 60, points: [point(event)] };
    stroke.current = { pointer: event.pointerId, line, travelled: 0 };
    drawTip(canvas.current.getContext("2d")!, line);
    if (color) playDraw();
  };

  const drawMove = (event: ReactPointerEvent) => {
    const active = stroke.current;
    if (!active || active.pointer !== event.pointerId || !canvas.current) return;
    const next = point(event);
    const last = active.line.points.at(-1)!;
    const distance = Math.hypot(next.x - last.x, next.y - last.y);
    if (distance < 3) return;
    active.line.points.push(next);
    drawTip(canvas.current.getContext("2d")!, active.line);
    active.travelled += distance;
    if (active.travelled > 130 && active.line.color) {
      active.travelled = 0;
      playDraw();
    }
  };

  const drawEnd = (event: ReactPointerEvent) => {
    const active = stroke.current;
    if (!active || active.pointer !== event.pointerId) return;
    stroke.current = null;
    change({ ...now.current, strokes: [...now.current.strokes, active.line], at: Date.now() });
  };

  return (
    <main className={`play ${touch ? "with-keys" : ""}`}>
      <div className="desk" onPointerCancel={drawEnd} onPointerDown={drawStart} onPointerMove={drawMove} onPointerUp={drawEnd}>
        <div className={`live ${leaving ? "arriving" : ""}`} key={page.id}>
          <Sheet beat={beat} canvasRef={canvas} caret page={page} scale={scale} />
        </div>
        {leaving && (
          <div className="leaving" key={leaving.id}>
            <Sheet page={leaving} scale={Math.min(view.width / leaving.width, view.height / leaving.height)} />
          </div>
        )}
      </div>

      <Confetti ref={confetti} />
      <Crayons color={color} onNewPage={() => turnPage()} onPick={setColor} />

      <div
        className={`way-out ${holding ? "holding" : ""}`}
        onPointerCancel={release}
        onPointerDown={(event) => event.pointerType === "touch" && hold()}
        onPointerLeave={release}
        onPointerUp={release}
      >
        <span>{touch ? "Grown-ups: press and hold here" : <>Grown-ups: hold {unlockKeys.join(" + ")}</>}</span>
        <svg aria-hidden viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <circle className="ring" cx="12" cy="12" pathLength="1" r="9" style={{ animationDuration: `${HOLD}ms` }} />
        </svg>
      </div>

      {touch && (
        <div className="touch-keys">
          {ROWS.map((row, i) => (
            <div key={row}>
              {[...row].map((letter) => (
                <button key={letter} onPointerDown={() => press(letter)} type="button">{letter}</button>
              ))}
              {i === 2 && <button aria-label="Delete" className="wide" onPointerDown={() => press("Backspace")} type="button">⌫</button>}
            </div>
          ))}
          <div><button aria-label="Space" className="space" onPointerDown={() => press(" ")} type="button" /></div>
        </div>
      )}

      {paused && !touch && (
        <div className="paused" onPointerDown={() => { onResume(); setPaused(false); }}>
          <p>Press any key to keep playing</p>
          <small>Grown-ups: to finish, hold <Keys keys={unlockKeys} /></small>
        </div>
      )}
    </main>
  );
};
