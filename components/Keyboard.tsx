"use client";

import { useEffect, useState } from "react";
import { ART, stampSvg, type Picture } from "@/lib/art";
import type { Language } from "@/lib/i18n";
import { fontOf } from "@/lib/page";
import { COLORS } from "@/lib/palette";
import { playAnimal, playErase, playKey, playTrick, playTune, wakeSound } from "@/lib/sound";
import { KEY_PICTURES } from "@/lib/words";

type Key = { id: string; label?: string; width: number; kind: "picture" | "letter" | "trick" | "shape" };
const TRICKS = ["Shift", "Control", "Alt", "Meta", "CapsLock"];
const ARROWS = ["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"];
const letters = (text: string): Key[] => [...text].map((id) => ({ id, width: 1, kind: "letter" }));
const trick = (id: string, label: string, width: number): Key => ({ id, label, width, kind: "trick" });

const rows = (sr: boolean): Key[][] => [
  Object.keys(KEY_PICTURES).map((id) => ({ id, label: id === "Escape" ? "Esc" : id, width: id === "Escape" ? 1.5 : 1.125, kind: "picture" })),
  [...letters("?1234567890-+"), trick("Backspace", "Delete", 2)],
  [trick("Tab", "Tab", 1.5), ...letters(sr ? "QWERTZUIOPŠĐ" : "QWERTYUIOP()"), { ...letters(sr ? "Ž" : "&")[0], width: 1.5 }],
  [trick("CapsLock", "Caps Lock", 1.75), ...letters(sr ? "ASDFGHJKLČĆ" : "ASDFGHJKL!:"), trick("Enter", "Enter", 2.25)],
  [trick("Shift", "Shift", 2.25), ...letters(sr ? "YXCVBNM,.=" : "ZXCVBNM,.="), trick("Shift", "Shift", 2.75)],
  [trick("Control", "Ctrl", 1.5), trick("Alt", "Alt", 1.5), trick("Meta", "Cmd / Win", 2), trick(" ", sr ? "Razmak" : "Space", 6), ...ARROWS.map((id): Key => ({ id, width: 1, kind: "shape" }))]
];

const SAYS: Record<Language, { title: string; note: string; letter: (key: string) => string; shape: string; keys: Record<string, string> }> = {
  sr: {
    title: "Svaki taster radi nešto lepo.", note: "Probaj ih. Baš ovi kojih se roditelji plaše imaju najbolja iznenađenja.",
    letter: (key) => `${key} se napiše u boji i odsvira ton.`, shape: "Strelice ostavljaju oblike.",
    keys: {
      Escape: "Esc pozove duha. Kad ga držiš dugo, izlaziš iz igre.", F1: "F1 lansira raketu.", F2: "F2 razvuče dugu.", F3: "F3 donese sladoled.", F4: "F4 pusti leptira.", F5: "F5 naduva balon.", F6: "F6 probudi robota.",
      F7: "F7 dovede žabu.", F8: "F8 dovede hobotnicu.", F9: "F9 ispeče kolač.", F10: "F10 pozove pčelu.", F11: "F11 nađe pečurku.", F12: "F12 stavi krunu.",
      Backspace: "Delete obriše jedno slovo na crtežu, i ništa više.", Tab: "Tab ostavi oblik u boji.", CapsLock: "Caps Lock promeni boje svih slova.", Enter: "Enter otvori novi red.", Shift: "Od Shifta sva slova poskoče.",
      Control: "Ctrl napravi salto sa kursorom.", Alt: "Od Alta se slova zanjišu.", Meta: "Cmd i Win bace konfete.", " ": "Razmak napravi mesta za sledeću reč."
    }
  },
  en: {
    title: "Every key does something nice.", note: "Try them. The ones parents worry about hold the best surprises.",
    letter: (key) => `${key} appears in color and plays a note.`, shape: "The arrows leave shapes.",
    keys: {
      Escape: "Esc calls a ghost. Hold it down and you leave the game.", F1: "F1 launches a rocket.", F2: "F2 paints a rainbow.", F3: "F3 brings ice cream.", F4: "F4 lets a butterfly go.", F5: "F5 blows up a balloon.", F6: "F6 wakes a robot.",
      F7: "F7 fetches a frog.", F8: "F8 fetches an octopus.", F9: "F9 bakes a cupcake.", F10: "F10 calls a bee.", F11: "F11 finds a mushroom.", F12: "F12 puts on a crown.",
      Backspace: "Delete rubs out one letter on the page, nothing else.", Tab: "Tab leaves a colored shape.", CapsLock: "Caps Lock changes every letter's color.", Enter: "Enter starts a new row.", Shift: "Shift makes every letter jump.",
      Control: "Ctrl makes the cursor do a somersault.", Alt: "Alt makes the letters wobble.", Meta: "Cmd and Win throw confetti.", " ": "Space makes room for the next word."
    }
  }
};

const Drawing = ({ html }: { html: string }) => <svg aria-hidden dangerouslySetInnerHTML={{ __html: html }} viewBox="0 0 200 200" />;
const colorAt = (row: number, i: number) => COLORS[(row * 4 + i * 3) % COLORS.length];

/** The whole keyboard as the game sees it. Touch a key to hear and read what it does. */
export const Keyboard = ({ language }: { language: Language }) => {
  const [on, setOn] = useState("F1");
  const says = SAYS[language];

  // Keys pressed for real light up here too. The hero already plays their sound.
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const id = [...event.key].length === 1 ? event.key.toLocaleUpperCase() : event.key;
      if (id === "Escape" || TRICKS.includes(id) || rows(language === "sr").some((row) => row.some((key) => key.id === id && key.kind === "letter"))) setOn(id);
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [language]);

  const touch = ({ id, kind }: Key) => {
    wakeSound();
    setOn(id);
    if (kind === "picture") {
      if (!playAnimal(KEY_PICTURES[id])) playTune(Object.keys(KEY_PICTURES).indexOf(id));
    } else if (TRICKS.includes(id)) playTrick(TRICKS.indexOf(id));
    else if (id === "Backspace") playErase();
    else playKey();
  };

  const picture = KEY_PICTURES[on] as Picture | undefined;
  return (
    <section className="keys" id="keys">
      <div className="keys-top">
        <div>
          <h2>{says.title}</h2>
          <p>{says.note}</p>
        </div>
        <p aria-live="polite" className="keys-says" key={on}>
          <Drawing html={picture ? ART[picture] : stampSvg(on.length === 1 ? 4 : on.startsWith("Arrow") ? 5 : 3, COLORS[on.charCodeAt(0) % COLORS.length])} />
          {says.keys[on] ?? (on.startsWith("Arrow") ? says.shape : says.letter(on))}
        </p>
      </div>
      <div className="board">
        {rows(language === "sr").map((row, r) => (
          <div className={`board-row ${row[0].kind === "picture" ? "pictures" : r === 5 ? "bottom" : "middle"}`} key={r}>
            {row.map((key, i) => (
              <button aria-label={key.label ?? key.id} aria-pressed={on === key.id} className={key.kind} data-key={key.id} key={key.id + i} onClick={() => touch(key)} style={{ flexGrow: key.width }} type="button">
                {key.kind === "picture" && <Drawing html={ART[KEY_PICTURES[key.id]]} />}
                {key.kind === "shape" && <Drawing html={stampSvg([0, 1, 4, 5][ARROWS.indexOf(key.id)], colorAt(r, i))} />}
                {key.kind === "letter" ? (
                  <span style={{ color: colorAt(r, i), fontFamily: `${fontOf((r + i) % 3).family}, sans-serif`, fontWeight: fontOf((r + i) % 3).weight }}>{key.id}</span>
                ) : key.kind !== "shape" && <small>{key.label}</small>}
              </button>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
};
