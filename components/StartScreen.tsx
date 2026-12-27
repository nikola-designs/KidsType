"use client";

import { useState } from "react";
import { DOWNLOADS } from "@/lib/desktop";
import { TEXT, type Language } from "@/lib/i18n";
import { Choices, useLook } from "./Choices";
import { Hero } from "./Hero";

type System = "mac" | "win";
const SYSTEMS: System[] = ["mac", "win"];
const LANGUAGES: [Language, string][] = [["sr", "Srpski"], ["en", "English"]];
type StartScreenProps = {
  language: Language; touch: boolean; saved: number; muted: boolean;
  onLanguage: (language: Language) => void; onStart: () => void; onPages: () => void; onMute: () => void; onQuit?: () => void; onAllow?: () => void;
};

export const StartScreen = ({ language, touch, saved, muted, onLanguage, onStart, onPages, onMute, onQuit, onAllow }: StartScreenProps) => {
  const [help, setHelp] = useState<System | null>(null);
  const [look, choose] = useLook();
  const text = TEXT[language];
  const offerApp = !onQuit;

  return (
    <main className="start">
      <Choices look={look} onChoose={choose} />
      <div className="first" data-button={look.button}>
        <Hero language={language} letters={look.letters} />
        <header>
          <strong>Kids Type</strong>
          <nav>
            {offerApp && <a className="to-parents" href="#parents">{text.forParents}</a>}
            {saved > 0 && <button onClick={onPages} type="button">{text.savedPages} ({saved})</button>}
            <button onClick={onMute} type="button">{muted ? text.soundOff : text.soundOn}</button>
            {onQuit && <button onClick={onQuit} type="button">{text.quit}</button>}
            <div className="languages" data-language={language}>
              {LANGUAGES.map(([code, name]) => (
                <button aria-label={name} aria-pressed={language === code} key={code} lang={code} onClick={() => onLanguage(code)} type="button">
                  <span>{name}</span><abbr>{code}</abbr>
                </button>
              ))}
            </div>
          </nav>
        </header>
        <section>
          <h1>{text.title}</h1>
          <p className="intro">{text.intro}</p>
          <button className="play-button" onClick={onStart} type="button">
            <svg aria-hidden viewBox="0 0 24 24"><path d="M8 5.500v13l11-6.500z" /></svg>
            {text.start}
          </button>
          <p className="exit">{touch ? text.exitTouch : <>{text.exit} <kbd>Esc</kbd></>}</p>
          {onAllow && <p className="allow">{text.allowNote} <button onClick={onAllow} type="button">{text.allow}</button></p>}
        </section>
        {offerApp && !touch && (
          <p className="get-app">
            {text.getApp}
            {SYSTEMS.map((system) => <a href={DOWNLOADS[system]} key={system} onClick={() => setHelp(system)}>{text.systems[system]}</a>)}
          </p>
        )}
      </div>

      {offerApp && (
        <section className="parents" id="parents">
          <div className="lead">
            <h2>{text.appTitle}</h2>
            <p>{text.appNote}</p>
          </div>
          <div className="systems">
            {SYSTEMS.map((system) => (
              <article key={system}>
                <h3>{text.systems[system]}</h3>
                <p>{text.needs[system]}</p>
                <a href={DOWNLOADS[system]} onClick={() => setHelp(system)}>{text.get} {text.systems[system]}</a>
                <button onClick={() => setHelp(system)} type="button">{text.firstTime}</button>
              </article>
            ))}
          </div>
          <dl>
            {text.promises.map(([title, detail]) => <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>)}
          </dl>
        </section>
      )}

      {help && (
        <aside aria-label={text.firstTime} className="help" role="dialog">
          <h2>{text.firstTime}: {text.systems[help]}</h2>
          <ol>{text.steps[help].map((step) => <li key={step}>{step}</li>)}</ol>
          <button autoFocus className="primary" onClick={() => setHelp(null)} type="button">{text.close}</button>
        </aside>
      )}
    </main>
  );
};
