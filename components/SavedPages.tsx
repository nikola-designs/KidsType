"use client";

import { useEffect, useState } from "react";
import { downloadPage, renderPage, type FileType } from "@/lib/export";
import { TEXT, type Language } from "@/lib/i18n";
import type { Page } from "@/lib/page";
import { GROUND } from "@/lib/palette";
import { HALO, INK, loadSignature, NAME_LENGTH, NO_SIGNATURE, PLACES, signaturePath, signatureText, storeSignature, type Signature } from "@/lib/signature";

/** What is drawn in the corner. An empty string when there is nothing to write or the font cannot be fetched. */
const sign = (page: Page, signature: Signature, language: Language) =>
  signaturePath(signatureText(signature, page, language), signature.place, page).catch(() => "");

const Preview = ({ page, label, language, signature }: { page: Page; label: string; language: Language; signature: Signature }) => {
  const [src, setSrc] = useState<string>();
  const [signed, setSigned] = useState("");
  useEffect(() => {
    let live = true;
    void renderPage(page, 900).then((canvas) => live && setSrc(canvas.toDataURL("image/jpeg", 0.85)));
    return () => { live = false; };
  }, [page]);
  useEffect(() => {
    let live = true;
    void sign(page, signature, language).then((path) => live && setSigned(path));
    return () => { live = false; };
  }, [page, signature, language]);
  const ratio = page.width / page.height;
  const paper = { aspectRatio: ratio, width: `min(100%, ${60 * ratio}vh)` };
  if (!src) return <div className="loading" style={paper} />;
  return (
    <div className="preview" style={paper}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt={label} src={src} />
      <svg aria-hidden viewBox={`0 0 ${page.width} ${page.height}`}>
        <path d={signed} fill={INK} paintOrder="stroke" stroke={GROUND} strokeLinejoin="round" strokeWidth={HALO} />
      </svg>
    </div>
  );
};

type SavedPagesProps = { language: Language; pages: Page[]; canContinue: boolean; onPlay: () => void; onHome: () => void; onRemove: (id: string) => void; onQuit?: () => void };

export const SavedPages = ({ language, pages, canContinue, onPlay, onHome, onRemove, onQuit }: SavedPagesProps) => {
  const text = TEXT[language];
  const [print, setPrint] = useState<string>();
  const [asking, setAsking] = useState<string>();

  const [signature, setSignature] = useState<Signature>(NO_SIGNATURE);
  useEffect(() => setSignature(loadSignature()), []);
  const change = (part: Partial<Signature>) => {
    const next = { ...signature, ...part };
    setSignature(next);
    storeSignature(next);
  };

  const save = async (page: Page, type: FileType) => downloadPage(page, type, await sign(page, signature, language));
  const startPrint = async (page: Page) => setPrint((await renderPage(page, 3200, "#ffffff", await sign(page, signature, language))).toDataURL("image/png"));

  return (
    <main className="pages">
      <header>
        <button className="back" onClick={onHome} type="button">
          <svg aria-hidden viewBox="0 0 24 24"><path d="M14 5l-7 7 7 7" /></svg>
          {text.back}
        </button>
        <nav>
          {onQuit && <button onClick={onQuit} type="button">{text.quit}</button>}
          <button className="primary" onClick={onPlay} type="button">{canContinue ? text.keepPlaying : text.start}</button>
        </nav>
      </header>
      <h1>{pages.length ? text.pages : text.noPages}</h1>
      <p>{pages.length ? text.pagesNote : text.noPagesNote}</p>
      {pages.length > 0 && (
        <fieldset className="signature">
          <legend>{text.signature}</legend>
          <label>
            <span>{text.signatureName}</span>
            <input autoComplete="off" maxLength={NAME_LENGTH} onChange={(event) => change({ name: event.target.value })} placeholder={text.signatureHint} type="text" value={signature.name} />
          </label>
          <div className="place" role="group" aria-label={text.signaturePlace}>
            <span aria-hidden>{text.signaturePlace}</span>
            <div data-place={signature.place}>
              {PLACES.map((place) => <button aria-pressed={signature.place === place} key={place} onClick={() => change({ place })} type="button">{text.places[place]}</button>)}
            </div>
          </div>
          <label className="date">
            <input checked={signature.date} onChange={(event) => change({ date: event.target.checked })} type="checkbox" />
            <span>{text.signatureDate}</span>
          </label>
        </fieldset>
      )}
      <ul>
        {pages.map((page) => (
          <li key={page.id}>
            <Preview label={`${text.pageFrom} ${new Date(page.at).toLocaleString(language === "sr" ? "sr-Latn-RS" : "en-GB")}`} language={language} page={page} signature={signature} />
            <div>
              <button onClick={() => save(page, "png")} type="button">{text.savePng}</button>
              <button onClick={() => save(page, "jpeg")} type="button">{text.saveJpeg}</button>
              <button onClick={() => save(page, "svg")} type="button">{text.saveSvg}</button>
              <button onClick={() => startPrint(page)} type="button">{text.print}</button>
              <button className="remove" onClick={() => (asking === page.id ? onRemove(page.id) : setAsking(page.id))} type="button">
                {asking === page.id ? text.removeSure : text.remove}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {print && <img alt="" className="print" onLoad={() => { window.print(); setPrint(undefined); }} src={print} />}
    </main>
  );
};
