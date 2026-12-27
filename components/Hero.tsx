"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Language } from "@/lib/i18n";
import { playAnimal, playKey, playWord, wakeSound } from "@/lib/sound";
import { LaptopPage, type LaptopPageHandle } from "./LaptopPage";

const WORDS: Record<Language, string> = { en: "dog", sr: "pas" };
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A real computer with a page of the game on it, and the dog that has jumped out of it.
 * It already works as a taste of the game: any key writes on the laptop, and typing the word makes the dog bark.
 */
export const Hero = ({ language }: { language: Language }) => {
  const dog = useRef<HTMLImageElement>(null);
  const page = useRef<LaptopPageHandle>(null);
  const typed = useRef("");
  const word = WORDS[language];

  const hop = useCallback(() => {
    if (still()) return;
    dog.current?.animate(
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

  const bark = () => {
    wakeSound();
    playAnimal("dog");
    page.current?.hop("dog");
    hop();
  };

  useEffect(() => {
    typed.current = "";
    const press = (event: KeyboardEvent) => {
      if ([...event.key].length !== 1 || event.key === " " || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      wakeSound();
      page.current?.type(event.key);
      typed.current = (typed.current + event.key.toLowerCase()).slice(-word.length);
      if (typed.current === word) {
        playWord(word, language, "dog");
        page.current?.hop("word");
        window.setTimeout(hop, 330);
      } else playKey();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [hop, language, word]);

  /* eslint-disable @next/next/no-img-element */
  return (
    <div aria-hidden className="hero">
      <div className="room">
        <img alt="" className="table" src="/hero/table.webp" />
        <LaptopPage
          key={language}
          language={language}
          onTap={(isDog) => {
            if (isDog) return bark();
            wakeSound();
            playKey();
          }}
          ref={page}
        />
        <div className="dog-shadow" />
        <div className="dog" data-toy="dog" onClick={bark}>
          <img alt="" draggable={false} ref={dog} src="/hero/dog.webp" />
        </div>
      </div>
    </div>
  );
};
