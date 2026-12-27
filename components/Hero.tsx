"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Language } from "@/lib/i18n";
import { playAnimal, playKey, playWord, wakeSound } from "@/lib/sound";

const WORDS: Record<Language, string> = { en: "dog", sr: "pas" };
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A real computer whose word has stepped out into the room as painted wood.
 * It already works as a taste of the game: any key makes a letter jump, and typing the word makes the dog bark.
 */
export const Hero = ({ language, letters }: { language: Language; letters: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const typed = useRef("");
  const word = WORDS[language];

  const hop = useCallback((name: string) => {
    if (still()) return;
    ref.current?.querySelector(`[data-toy="${name}"] img`)?.animate(
      [
        { transform: "none" },
        { transform: "scale(1.05, .92)", offset: 0.18 },
        { transform: "translateY(-13%) rotate(-4deg)", offset: 0.48 },
        { transform: "scale(1.03, .96)", offset: 0.8 },
        { transform: "none" }
      ],
      { duration: 560, easing: "ease-in-out" }
    );
  }, []);

  const touch = (name: string) => {
    wakeSound();
    if (name === "dog") playAnimal("dog");
    else playKey();
    hop(name);
  };

  useEffect(() => {
    typed.current = "";
    const press = (event: KeyboardEvent) => {
      if (event.key.length !== 1 || event.key === " " || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      wakeSound();
      const key = event.key.toLowerCase();
      typed.current = (typed.current + key).slice(-word.length);
      if (typed.current === word) {
        playWord(word, language, "dog");
        [...word].forEach((letter, i) => window.setTimeout(() => hop(`letter-${letter}`), i * 90));
        window.setTimeout(() => hop("dog"), 330);
        return;
      }
      playKey();
      hop(`letter-${word.includes(key) ? key : word[Math.floor(Math.random() * word.length)]}`);
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [hop, language, word]);

  /* eslint-disable @next/next/no-img-element */
  return (
    <div aria-hidden className="hero" ref={ref}>
      <div className="room">
        <img alt="" className="table" src="/hero/table.webp" />
        <div className={`word ${letters}`} key={word + letters}>
          {[...word].map((letter, i) => (
            <div className={`letter letter-${i + 1}`} data-toy={`letter-${letter}`} key={letter} onClick={() => touch(`letter-${letter}`)}>
              <img alt="" draggable={false} src={`/hero/${letters}/${letter}.webp`} />
            </div>
          ))}
        </div>
        <div className="dog-shadow" />
        <div className="dog" data-toy="dog" onClick={() => touch("dog")}>
          <img alt="" draggable={false} src="/hero/dog.webp" />
        </div>
      </div>
    </div>
  );
};
