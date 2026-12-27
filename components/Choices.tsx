"use client";

import { useEffect, useState } from "react";

export const LETTERS = [["keys", "Tasteri"], ["felt", "Filc"], ["clay", "Plastelin"]] as const;
export const BUTTONS = [["orange", "Narandžasto"], ["plum", "Šljiva"], ["blue", "Plavo"]] as const;
export type Look = { letters: string; button: string };

const pick = (value: string | null, list: readonly (readonly [string, string])[], fallback: string) => list.some(([id]) => id === value) ? value! : fallback;

/** Only on the proposal branch: lets the owner try letters and button colours together. */
export const useLook = () => {
  const [look, setLook] = useState<Look>({ letters: "keys", button: "orange" });
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search);
    setLook({ letters: pick(asked.get("slova"), LETTERS, "keys"), button: pick(asked.get("dugme"), BUTTONS, "orange") });
  }, []);
  const choose = (part: Partial<Look>) => {
    const next = { ...look, ...part };
    setLook(next);
    window.history.replaceState(null, "", `?slova=${next.letters}&dugme=${next.button}`);
  };
  return [look, choose] as const;
};

export const Choices = ({ look, onChoose }: { look: Look; onChoose: (part: Partial<Look>) => void }) => (
  <aside aria-label="Predlozi" className="choices">
    <div><b>Slova</b>{LETTERS.map(([id, name]) => <button aria-pressed={look.letters === id} key={id} onClick={() => onChoose({ letters: id })} type="button">{name}</button>)}</div>
    <div><b>Dugme</b>{BUTTONS.map(([id, name]) => <button aria-pressed={look.button === id} data-colour={id} key={id} onClick={() => onChoose({ button: id })} type="button">{name}</button>)}</div>
  </aside>
);
