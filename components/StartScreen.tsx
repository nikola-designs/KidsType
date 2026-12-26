"use client";

import { useState } from "react";
import { ART, type Picture } from "@/lib/art";
import { DOWNLOADS } from "@/lib/desktop";
import { TEXT, type Language } from "@/lib/i18n";

const SCENE: Picture[] = ["tree", "house", "dog", "flower", "car", "duck", "cat", "ball", "apple"];

type StartScreenProps = {
  language: Language; system: "mac" | "win"; touch: boolean; saved: number; muted: boolean;
  onLanguage: (language: Language) => void; onStart: () => void; onPages: () => void; onMute: () => void; onQuit?: () => void; onAllow?: () => void;
};

export const StartScreen = ({ language, system, touch, saved, muted, onLanguage, onStart, onPages, onMute, onQuit, onAllow }: StartScreenProps) => {
  const [help, setHelp] = useState<"mac" | "win" | null>(null);
  const text = TEXT[language];
  const other = system === "mac" ? "win" : "mac";
  const offerApp = !onQuit && !touch;

  return (
    <main className="start">
      <header>
        <strong>Kids Type</strong>
        <nav>
          <div className="languages">
            <button aria-pressed={language === "sr"} lang="sr" onClick={() => onLanguage("sr")} type="button">Srpski</button>
            <button aria-pressed={language === "en"} lang="en" onClick={() => onLanguage("en")} type="button">English</button>
          </div>
          {saved > 0 && <button onClick={onPages} type="button">{text.savedPages} ({saved})</button>}
          <button onClick={onMute} type="button">{muted ? text.soundOff : text.soundOn}</button>
          {onQuit && <button onClick={onQuit} type="button">{text.quit}</button>}
        </nav>
      </header>
      <section>
        <h1>{text.title}</h1>
        <p>{text.intro}</p>
        <div className="go">
          <button className="primary" onClick={onStart} type="button">{text.start}</button>
          {offerApp && <a className="secondary" href={DOWNLOADS[system]} onClick={() => setHelp(system)}>{text.download[system]}</a>}
        </div>
        <p className="exit">{touch ? text.exitTouch : <>{text.exit} <kbd>Esc</kbd></>}</p>
        {offerApp && (
          <p className="app-note">
            {text.appNote} <a href={DOWNLOADS[other]} onClick={() => setHelp(other)}>{text.other[other]}</a>
            <button onClick={() => setHelp(system)} type="button">{text.firstTime}</button>
          </p>
        )}
        {onAllow && <p className="app-note">{text.allowNote}<button onClick={onAllow} type="button">{text.allow}</button></p>}
      </section>
      <div aria-hidden className="scene">
        {SCENE.map((name) => <svg dangerouslySetInnerHTML={{ __html: ART[name] }} key={name} viewBox="0 0 200 188" />)}
      </div>
      {help && (
        <aside aria-label={text.firstTime} className="help" role="dialog">
          <h2>{text.firstTime}</h2>
          <ol>{text.steps[help].map((step) => <li key={step}>{step}</li>)}</ol>
          <button autoFocus className="primary" onClick={() => setHelp(null)} type="button">{text.close}</button>
        </aside>
      )}
    </main>
  );
};
