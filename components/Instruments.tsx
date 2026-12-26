"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { INSTRUMENTS, isBlack, NOTES, type Instrument } from "@/lib/music";
import { playInstrument, playSong, stopSong } from "@/lib/sound";
import type { Text } from "@/lib/i18n";
import { ART } from "@/lib/art";

const ICONS: Record<Instrument, string> = {
  piano: `<rect x="4" y="10" width="56" height="44" rx="6" fill="#1c3226"/><path d="M10 26h13v22H10zM25.500 26h13v22h-13zM41 26h13v22H41z" fill="#fff"/><path d="M19 26h8v12h-8zM35 26h8v12h-8z" fill="#1c3226"/>`,
  xylophone: `<path d="M6 18l52 6v16L6 46z" fill="#8a4a22"/><rect x="9" y="8" width="9" height="48" rx="4" fill="#e5432d"/><rect x="21" y="12" width="9" height="40" rx="4" fill="#ffd024"/><rect x="33" y="15" width="9" height="34" rx="4" fill="#157a52"/><rect x="45" y="18" width="9" height="28" rx="4" fill="#2a4bd0"/>`,
  guitar: `<path d="M34 30L54 10" stroke="#8a4a22" stroke-width="7"/><path d="M49 5l10 10-5 5L44 10z" fill="#1c3226"/><circle cx="21" cy="43" r="17" fill="#f07d13"/><circle cx="33" cy="31" r="12" fill="#f07d13"/><circle cx="25" cy="39" r="6" fill="#1c3226"/><path d="M13 45l6 6" stroke="#1c3226" stroke-width="4" stroke-linecap="round"/>`,
  drums: `<path d="M10 26h44v22q0 8-22 8t-22-8z" fill="#e5432d"/><ellipse cx="32" cy="26" rx="22" ry="8" fill="#fff"/><path d="M12 36l10 18M52 36L42 54M32 36v19" stroke="#ffd024" stroke-width="4"/><path d="M8 6l18 18M56 6L38 24" stroke="#8a4a22" stroke-width="5" stroke-linecap="round"/>`,
  shaker: `<path d="M26 38L12 56" stroke="#8a4a22" stroke-width="8" stroke-linecap="round"/><ellipse cx="38" cy="24" rx="17" ry="20" fill="#7b2f8f" transform="rotate(38 38 24)"/><path d="M27 13q14 4 22 22" fill="none" stroke="#ffd024" stroke-width="5" stroke-linecap="round"/>`
};
const BELL = `<path d="M100 24c-36 0-54 28-54 62 0 38-10 46-22 60h152c-12-14-22-22-22-60 0-34-18-62-54-62z" fill="#f7ae1b"/><circle cx="100" cy="164" r="18" fill="#e58d06"/><circle cx="100" cy="22" r="12" fill="#e58d06"/>`;
const SONG_ART = [ART.star, ART.moon, ART.sun, BELL];

const MARACA = (body: string, band: string) =>
  `<path d="M60 116v78" stroke="#8a4a22" stroke-width="18" stroke-linecap="round"/><ellipse cx="60" cy="68" rx="48" ry="60" fill="${body}"/><path d="M15 54q45 22 90 0M14 78q46 22 92 0" fill="none" stroke="${band}" stroke-width="9"/><circle cx="46" cy="100" r="5" fill="#1c3226"/><circle cx="74" cy="100" r="5" fill="#1c3226"/><path d="M50 111q10 8 20 0" fill="none" stroke="#1c3226" stroke-width="5" stroke-linecap="round"/>`;

/** Shows a key being pressed, whoever pressed it: a finger, the keyboard or a tune. */
export const lightUp = (index: number) => {
  const key = document.querySelector<HTMLElement>(`.stage [data-note="${index}"]`);
  if (!key) return;
  key.classList.remove("lit");
  void key.getBoundingClientRect();
  key.classList.add("lit");
  window.setTimeout(() => key.classList.remove("lit"), 260);
};

/** The crayon wears the color in use. The eraser is cream. */
const CrayonIcon = ({ color }: { color: string | null }) => (
  <svg viewBox="0 0 64 64">
    <g transform="rotate(40 32 32)">
      <path d="M27 5q5-5 10 0l6 13H21z" fill={color ?? "#fff7e6"} />
      <rect fill={color ?? "#fff7e6"} height="42" rx="4" width="24" x="20" y="17" />
      <path d="M20 25h24v26H20z" fill="#fff" opacity=".35" />
      <path d="M20 28h24M20 48h24" stroke="#1c3226" strokeWidth="3" />
    </g>
  </svg>
);

type PickerProps = { color: string | null; open: Instrument | null; text: Text; onPick: (instrument: Instrument | null) => void };
export const InstrumentPicker = ({ color, open, text, onPick }: PickerProps) => (
  <div className="picker">
    <button aria-label={text.crayons} aria-pressed={open === null} onClick={() => onPick(null)} tabIndex={-1} title={text.crayons} type="button">
      <CrayonIcon color={color} />
    </button>
    {INSTRUMENTS.map((name) => (
      <button aria-label={text.instruments[name]} aria-pressed={open === name} key={name} onClick={() => onPick(open === name ? null : name)} tabIndex={-1} title={text.instruments[name]} type="button">
        <svg dangerouslySetInnerHTML={{ __html: ICONS[name] }} viewBox="0 0 64 64" />
      </button>
    ))}
  </div>
);

type StageProps = { instrument: Instrument; song: number | null; text: Text; onSong: (song: number | null) => void };
export const InstrumentStage = ({ instrument, song, text, onSong }: StageProps) => {
  const touching = useRef(new Map<number, string | undefined>());
  const travelled = useRef(0);

  useEffect(() => {
    if (song === null) return;
    playSong(
      song, instrument,
      (midi, step) => {
        const notes = NOTES[instrument];
        if (instrument === "drums" || instrument === "shaker") lightUp(step % 2);
        else if (instrument === "guitar") lightUp(notes.reduce((best, note, i) => (Math.abs(note - midi) < Math.abs(notes[best] - midi) ? i : best), 0));
        else lightUp(notes.indexOf(midi));
      },
      () => onSong(null)
    );
    return stopSong;
  }, [instrument, onSong, song]);

  const noteAt = (event: ReactPointerEvent) =>
    document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-note]")?.dataset.note;
  const hit = (note: string | undefined) => {
    if (note === undefined) return;
    playInstrument(instrument, Number(note));
    lightUp(Number(note));
  };

  const down = (event: ReactPointerEvent) => {
    event.preventDefault();
    const note = noteAt(event);
    touching.current.set(event.pointerId, note);
    hit(note);
  };
  /** Sliding across the keys or strings plays each one. The shaker sounds as it moves, pressed or not. */
  const move = (event: ReactPointerEvent) => {
    if (instrument === "shaker") {
      travelled.current += Math.hypot(event.movementX, event.movementY);
      if (travelled.current > 70) {
        travelled.current = 0;
        hit(noteAt(event));
      }
      return;
    }
    if (!touching.current.has(event.pointerId)) return;
    const note = noteAt(event);
    if (note !== touching.current.get(event.pointerId)) {
      touching.current.set(event.pointerId, note);
      hit(note);
    }
  };
  const up = (event: ReactPointerEvent) => touching.current.delete(event.pointerId);

  return (
    <div className={`stage ${instrument}`}>
      <div className="surface" onPointerCancel={up} onPointerDown={down} onPointerLeave={up} onPointerMove={move} onPointerUp={up}>
        {instrument === "piano" && NOTES.piano.map((midi, i) => <i className={isBlack(midi) ? "black" : "white"} data-note={i} key={midi} />)}
        {instrument === "xylophone" && NOTES.xylophone.map((midi, i) => <i data-note={i} key={midi} style={{ height: `${100 - i * 6}%` }} />)}
        {instrument === "guitar" && NOTES.guitar.map((midi, i) => <i data-note={i} key={midi}><b style={{ height: 7 - i }} /></i>)}
        {instrument === "drums" && NOTES.drums.map((i) => <i data-note={i} key={i} />)}
        {instrument === "shaker" && [["#7b2f8f", "#ffd024"], ["#e5432d", "#fff7e6"]].map(([body, band], i) => (
          <i data-note={i} key={body}><svg dangerouslySetInnerHTML={{ __html: MARACA(body, band) }} viewBox="0 0 120 204" /></i>
        ))}
      </div>
      <div className="songs">
        {SONG_ART.map((art, i) => (
          <button aria-label={song === i ? text.stop : text.tunes[i]} aria-pressed={song === i} key={text.tunes[i]} onClick={() => onSong(song === i ? null : i)} tabIndex={-1} title={text.tunes[i]} type="button">
            <svg dangerouslySetInnerHTML={{ __html: art }} viewBox="0 0 200 200" />
          </button>
        ))}
      </div>
    </div>
  );
};
