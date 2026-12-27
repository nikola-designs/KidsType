"use client";

import { useEffect, useState } from "react";
import { DOWNLOADS } from "@/lib/desktop";
import { TEXT, type Language } from "@/lib/i18n";
import { Hero } from "./Hero";
import { DownIcon, PlayIcon, SoundIcon } from "./icons";
import { Keyboard } from "./Keyboard";

type System = "mac" | "win";
const SYSTEMS: System[] = ["mac", "win"];
const LANGUAGES: [Language, string][] = [["sr", "Srpski"], ["en", "English"]];
const HOLD = 1200;
type StartScreenProps = {
  language: Language; touch: boolean; saved: number; muted: boolean;
  onLanguage: (language: Language) => void; onStart: () => void; onPages: () => void; onMute: () => void; onQuit?: () => void; onAllow?: () => void;
};

export const StartScreen = ({ language, touch, saved, muted, onLanguage, onStart, onPages, onMute, onQuit, onAllow }: StartScreenProps) => {
  const [help, setHelp] = useState<System | null>(null);
  const [exit, setExit] = useState<"idle" | "holding" | "done">("idle");
  const text = TEXT[language];
  const offerApp = !onQuit;

  // Enter starts the game. Holding Esc lets a parent try the way out before handing over the keyboard.
  useEffect(() => {
    let timer = 0;
    const down = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.key === "Enter" && !(event.target as Element).closest("a, button")) onStart();
      if (event.key === "Escape") {
        setExit("holding");
        timer = window.setTimeout(() => setExit("done"), HOLD);
      }
    };
    const up = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      window.clearTimeout(timer);
      setExit((now) => (now === "done" ? now : "idle"));
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [onStart]);

  return (
    <main className="start">
      <div className="first">
        <Hero language={language} />
        <header>
          <strong>Kids Type</strong>
          <nav>
            <a href="#keys">{text.howItWorks}</a>
            {offerApp && <a href="#parents">{text.forParents}</a>}
            {saved > 0 && <button className="link" onClick={onPages} type="button">{text.savedPages}</button>}
            {onQuit && <button className="link" onClick={onQuit} type="button">{text.quit}</button>}
          </nav>
          <div className="settings">
            <button aria-label={muted ? text.soundOff : text.soundOn} aria-pressed={!muted} className="sound" onClick={onMute} title={muted ? text.soundOff : text.soundOn} type="button">
              <SoundIcon off={muted} />
            </button>
            <div className="languages" data-language={language}>
              {LANGUAGES.map(([code, name]) => (
                <button aria-label={name} aria-pressed={language === code} key={code} lang={code} onClick={() => onLanguage(code)} title={name} type="button">{code}</button>
              ))}
            </div>
          </div>
        </header>
        <section>
          <h1>{text.title}</h1>
          <p className="intro">{text.intro}</p>
          <div className="actions">
            <button className="button play-button" onClick={onStart} type="button">
              <PlayIcon />{text.start}{!touch && <kbd>Enter</kbd>}
            </button>
            {offerApp && !touch && SYSTEMS.map((system) => (
              <a className="button outline" href={DOWNLOADS[system]} key={system} onClick={() => setHelp(system)}><DownIcon />{text.systems[system]}</a>
            ))}
            {onAllow && <p className="allow">{text.allowNote} <button onClick={onAllow} type="button">{text.allow}</button></p>}
          </div>
          <p className="exit">
            {touch ? text.exitTouch : exit === "done" ? text.exitLearned : <>{text.exit} <kbd className={exit}>Esc</kbd></>}
          </p>
        </section>
      </div>

      <Keyboard language={language} />

      {offerApp && (
        <section className="parents" id="parents">
          <div className="lead">
            <h2>{text.appTitle}</h2>
            <p>{text.appNote}</p>
          </div>
          <ul className="systems">
            {SYSTEMS.map((system) => (
              <li key={system}>
                <div><h3>{text.systems[system]}</h3><p>{text.needs[system]}</p></div>
                <button className="link" onClick={() => setHelp(system)} type="button">{text.firstTime}</button>
                <a aria-label={`${text.get} ${text.systems[system]}`} className="button light" href={DOWNLOADS[system]} onClick={() => setHelp(system)}><DownIcon />{text.getShort}</a>
              </li>
            ))}
          </ul>
          <dl>
            {text.promises.map(([title, detail]) => <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>)}
          </dl>
        </section>
      )}

      {help && (
        <aside aria-label={text.firstTime} className="help" role="dialog">
          <h2>{text.firstTime}: {text.systems[help]}</h2>
          <ol>{text.steps[help].map((step) => <li key={step}>{step}</li>)}</ol>
          <button autoFocus className="button primary" onClick={() => setHelp(null)} type="button">{text.close}</button>
        </aside>
      )}
    </main>
  );
};
