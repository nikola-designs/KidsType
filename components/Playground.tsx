"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Confetti, type ConfettiHandle } from "./Confetti";
import { Crayons } from "./Crayons";
import { InstrumentPicker, InstrumentStage, lightUp } from "./Instruments";
import { Sheet } from "./Sheet";
import type { Picture } from "@/lib/art";
import { desktop } from "@/lib/desktop";
import { drawTip } from "@/lib/draw";
import { currentRun, isBlank, layoutPage, makeChar, makeStamp, newPage, nextId, PAGE_HEIGHT, SIZES, type Item, type Page, type Size, type Stroke } from "@/lib/page";
import { TEXT, type Language } from "@/lib/i18n";
import { keyToNote, type Instrument } from "@/lib/music";
import { COLORS } from "@/lib/palette";
import { playAnimal, playDraw, playErase, playInstrument, playKey, playPage, playTrick, playTune, playWord } from "@/lib/sound";
import { couldGrow, findPictureWord, firstWord, isOnTheWay, KEY_PICTURES } from "@/lib/words";

const HOLD = 1200;
/** How long "sun" waits in case it is on its way to "sunce". */
const GROW = 700;
/** These keys never write on the page, so the way out leaves no marks behind. */
const TRICKS = ["Shift", "Control", "Alt", "Meta", "CapsLock"];
const SAME_KEY: Record<string, string> = { AltGraph: "Alt", OS: "Meta", Fn: "Shift", FnLock: "CapsLock", NumLock: "CapsLock", ScrollLock: "CapsLock" };
const PICTURE_KEYS = Object.keys(KEY_PICTURES);
const ROWS: Record<Language, string[]> = { en: ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"], sr: ["QWERTZUIOPŠĐ", "ASDFGHJKLČĆ", "YXCVBNMŽ"] };
const KEYS_HEIGHT = 196;
/** How much taller an open instrument is than the crayon tray. */
const STAGE_EXTRA = 96;

type PlaygroundProps = {
  start: Page | null;
  language: Language;
  touch: boolean;
  onSave: (page: Page) => void;
  onUnlock: (page: Page) => void;
  onResume: () => void;
};

export const Playground = ({ start, language, touch, onSave, onUnlock, onResume }: PlaygroundProps) => {
  const [view, setView] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const [page, setPage] = useState<Page>(() => start ?? newPage((PAGE_HEIGHT * view.width) / view.height));
  const [leaving, setLeaving] = useState<Page | null>(null);
  const [color, setColor] = useState<string | null>("#2a4bd0");
  const [beat, setBeat] = useState(0);
  const [holding, setHolding] = useState(false);
  const [size, setSize] = useState<Size>("m");
  const [instrument, setInstrument] = useState<Instrument | null>(null);
  const [song, setSong] = useState<number | null>(null);
  const text = TEXT[language];

  const now = useRef(page);
  const confetti = useRef<ConfettiHandle>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stroke = useRef<{ pointer: number; line: Stroke; travelled: number } | null>(null);
  const holdTimer = useRef<number>(undefined);
  const wordTimer = useRef<number>(undefined);
  const praised = useRef(0);
  const waiting = useRef<{ word: string; language: Language; picture: Picture; lastId: number } | null>(null);
  const growTimer = useRef<number>(undefined);

  const reserve = (((touch ? KEYS_HEIGHT : 0) + (instrument ? STAGE_EXTRA : 0)) * PAGE_HEIGHT) / view.height;
  // Key presses read these, so changing them never rebuilds the keyboard handlers.
  const settings = useRef({ size, instrument, reserve });
  settings.current = { size, instrument, reserve };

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
      const fresh = newPage((PAGE_HEIGHT * window.innerWidth) / window.innerHeight);
      change({ ...fresh, items });
      playPage();
    },
    [change, onSave]
  );

  const hop = (ids: number[], gap = 60) =>
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches && ids.forEach((id, i) =>
      document.querySelector(`.live [data-mark="${id}"]`)?.animate(
        [{ transform: "none" }, { transform: "translateY(-34px) rotate(-7deg)", offset: 0.4 }, { transform: "scale(1.12,.86)", offset: 0.75 }, { transform: "none" }],
        { duration: 420, delay: gap * i, easing: "ease-in-out" }
      )
    );

  const celebrate = useCallback((word: string, language: Language, items: Item[], picture?: Picture) => {
    const big = picture !== undefined;
    playWord(word, language, picture);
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
    const found = last && last.id !== praised.current ? firstWord(run, language) : null;
    if (last && found) {
      praised.current = last.id;
      celebrate(found.word, found.language, items);
    }
  }, [celebrate, language]);

  const add = useCallback(
    (item: Item) => {
      const next = { ...now.current, items: [...now.current.items, item], at: Date.now() };
      if (layoutPage(next, settings.current.size, settings.current.reserve).full) turnPage(item.kind === "break" || item.kind === "space" ? [] : [item]);
      else change(next);
    },
    [change, turnPage]
  );

  /** Puts the picture right after its word, even if more letters have been typed since. */
  const reveal = useCallback(() => {
    window.clearTimeout(growTimer.current);
    const found = waiting.current;
    waiting.current = null;
    const end = found ? now.current.items.findIndex((item) => item.id === found.lastId) + 1 : 0;
    if (!found || !end) return;
    const { items } = now.current;
    const drawing: Item = { kind: "picture", id: nextId(), picture: found.picture, size: settings.current.size };
    const next = { ...now.current, items: [...items.slice(0, end), drawing, ...items.slice(end)], at: Date.now() };
    if (layoutPage(next, settings.current.size, settings.current.reserve).full) turnPage([drawing]);
    else change(next);
    celebrate(found.word, found.language, items.slice(0, end), found.picture);
  }, [celebrate, change, turnPage]);

  /** Shift: letters jump. Ctrl: the cursor flips. Alt: letters wobble. Windows / Command: confetti. Caps Lock: new colors. */
  const trick = useCallback(
    (key: string) => {
      playTrick(TRICKS.indexOf(key));
      const caret = document.querySelector(".live .caret-body");
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (key === "Shift") hop(now.current.items.filter((item) => item.kind !== "space" && item.kind !== "break").map((item) => item.id), 18);
      if (key === "Control" && !still) {
        caret?.animate(
          [{ transform: "none" }, { transform: "translateY(-46px) rotate(200deg)", offset: 0.5 }, { transform: "rotate(360deg)" }],
          { duration: 520, easing: "ease-in-out" }
        );
      }
      if (key === "Alt" && !still) {
        document.querySelectorAll(".live [data-mark]").forEach((mark) =>
          mark.animate([0, 14, -14, 9, -6, 0].map((turn) => ({ transform: `rotate(${turn}deg)` })), { duration: 560 })
        );
      }
      if (key === "Meta") {
        const box = caret?.getBoundingClientRect();
        if (box) confetti.current?.burst(box.x + box.width / 2, box.y + box.height / 2, 34);
      }
      if (key === "CapsLock") {
        change({
          ...now.current,
          items: now.current.items.map((item) =>
            item.kind === "char" || item.kind === "stamp" ? { ...item, color: COLORS[(COLORS.indexOf(item.color as (typeof COLORS)[number]) + 1) % COLORS.length] } : item
          )
        });
      }
    },
    [change]
  );

  const press = useCallback(
    (pressed: string) => {
      const key = SAME_KEY[pressed] ?? pressed;
      window.clearTimeout(wordTimer.current);
      setBeat((value) => value + 1);
      if (waiting.current && !TRICKS.includes(key)) {
        const { items: written } = now.current;
        const since = written.length - 1 - written.findIndex((item) => item.id === waiting.current!.lastId);
        const start = currentRun(written).slice(-(waiting.current.word.length + since));
        window.clearTimeout(growTimer.current);
        if ([...key].length > 1 || !isOnTheWay(start + key.toLowerCase())) reveal();
      }
      const { items } = now.current;
      const last = items.at(-1);

      if (key === "Backspace" || key === "Delete") {
        playErase();
        if (last) change({ ...now.current, items: items.slice(0, -1) });
        return;
      }
      if (TRICKS.includes(key)) {
        trick(key);
        return;
      }
      if (KEY_PICTURES[key]) {
        if (!playAnimal(KEY_PICTURES[key])) playTune(PICTURE_KEYS.indexOf(key));
        add({ kind: "picture", id: nextId(), picture: KEY_PICTURES[key], quick: true, size: settings.current.size });
        return;
      }
      const { instrument: playing } = settings.current;
      if (playing) {
        const note = keyToNote(playing, key);
        playInstrument(playing, note);
        lightUp(note);
      } else playKey();
      if (key === " " || key === "Enter") {
        checkFirstWord();
        if (last && last.kind !== "break" && !(key === " " && last.kind === "space")) add({ kind: key === " " ? "space" : "break", id: nextId() });
        return;
      }
      if ([...key].length > 1) {
        add(makeStamp(settings.current.size));
        return;
      }
      const upper = key.toLocaleUpperCase();
      add(makeChar([...upper].length === 1 ? upper : key, settings.current.size));
      const found = findPictureWord(currentRun(now.current.items), language);
      if (found) waiting.current = { ...found, lastId: now.current.items.at(-1)!.id };
      if (waiting.current) {
        if (found && !couldGrow(found.word)) reveal();
        else growTimer.current = window.setTimeout(reveal, GROW);
      } else {
        wordTimer.current = window.setTimeout(checkFirstWord, 1100);
      }
    },
    [add, change, checkFirstWord, language, reveal, trick]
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
    let escape = false;
    const down = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();
      // Esc held down is the way out. A quick tap is just another key for the child.
      if (event.key === "Escape") {
        if (!escape) {
          escape = true;
          hold();
        }
        return;
      }
      if (event.repeat) return;
      // If the browser drops full screen, play carries on and the next key brings it back.
      if (!document.fullscreenElement) onResume();
      // Shortcuts such as Ctrl + C do what Ctrl does, and nothing else.
      press((event.ctrlKey || event.metaKey) && !event.altKey ? "Control" : event.key);
    };
    const up = (event: KeyboardEvent) => {
      event.preventDefault();
      if (event.key === "Escape") {
        if (escape) press("Escape");
        escape = false;
        release();
      }
      // A Mac reports Caps Lock going off only as a key release.
      if (event.key === "CapsLock" && /Mac/.test(navigator.platform) && !event.getModifierState("CapsLock")) press("CapsLock");
    };
    const stop = (event: Event) => event.preventDefault();
    const leave = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    const away = () => {
      escape = false;
      release();
    };
    window.addEventListener("blur", away);
    window.addEventListener("wheel", stop, { passive: false });
    window.addEventListener("contextmenu", stop);
    window.addEventListener("beforeunload", leave);
    return () => {
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("keyup", up, true);
      window.removeEventListener("blur", away);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("contextmenu", stop);
      window.removeEventListener("beforeunload", leave);
    };
  }, [hold, onResume, press, release]);

  // The desktop app catches system keys before they do anything, and passes them on here.
  useEffect(() => desktop()?.onKey(press), [press]);

  useEffect(() => () => {
    window.clearTimeout(holdTimer.current);
    window.clearTimeout(wordTimer.current);
    window.clearTimeout(growTimer.current);
  }, []);

  useEffect(() => {
    const resize = () => {
      const next = { width: window.innerWidth, height: window.innerHeight };
      setView(next);
      // An empty page takes the new screen shape. A used one keeps its own.
      if (isBlank(now.current)) change(newPage((PAGE_HEIGHT * next.width) / next.height));
    };
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [change]);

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
    if (!touch && !document.fullscreenElement) onResume();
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
          <Sheet beat={beat} canvasRef={canvas} caret next={size} page={page} scale={scale} />
        </div>
        {leaving && (
          <div className="leaving" key={leaving.id}>
            <Sheet page={leaving} scale={Math.min(view.width / leaving.width, view.height / leaving.height)} />
          </div>
        )}
      </div>

      <Confetti ref={confetti} />
      <div className="tools">
        <div className="sizes">
          {SIZES.map((name) => (
            <button aria-label={text.size[name]} aria-pressed={size === name} key={name} onClick={() => setSize(name)} tabIndex={-1} type="button">{name.toUpperCase()}</button>
          ))}
        </div>
        <InstrumentPicker color={color} onPick={(name) => { setSong(null); setInstrument(name); }} open={instrument} text={text} />
      </div>
      {instrument && <InstrumentStage instrument={instrument} key={instrument} onSong={setSong} song={song} text={text} />}
      <Crayons color={color} hidden={instrument !== null} language={language} onNewPage={() => turnPage()} onPick={setColor} />

      <div
        className={`way-out ${holding ? "holding" : ""}`}
        onPointerCancel={release}
        onPointerDown={(event) => event.pointerType === "touch" && hold()}
        onPointerLeave={release}
        onPointerUp={release}
      >
        <span>{touch ? text.wayOutTouch : text.wayOut}</span>
        <svg aria-hidden viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <circle className="ring" cx="12" cy="12" pathLength="1" r="9" style={{ animationDuration: `${HOLD}ms` }} />
        </svg>
      </div>

      {touch && (
        <div className="touch-keys">
          {ROWS[language].map((row, i) => (
            <div key={row}>
              {[...row].map((letter) => (
                <button key={letter} onPointerDown={() => press(letter)} type="button">{letter}</button>
              ))}
              {i === 2 && <button aria-label={text.deleteKey} className="wide" onPointerDown={() => press("Backspace")} type="button">⌫</button>}
            </div>
          ))}
          <div><button aria-label={text.spaceKey} className="space" onPointerDown={() => press(" ")} type="button" /></div>
        </div>
      )}
    </main>
  );
};
