"use client";

import { useEffect, useState } from "react";
import { downloadPage, renderPage } from "@/lib/export";
import { TEXT, type Language } from "@/lib/i18n";
import type { Page } from "@/lib/page";

const Preview = ({ page, label }: { page: Page; label: string }) => {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let live = true;
    void renderPage(page, 900).then((canvas) => live && setSrc(canvas.toDataURL("image/jpeg", 0.85)));
    return () => { live = false; };
  }, [page]);
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img alt={label} src={src} /> : <div className="loading" style={{ aspectRatio: page.width / page.height }} />;
};

type SavedPagesProps = { language: Language; pages: Page[]; canContinue: boolean; onPlay: () => void; onHome: () => void; onRemove: (id: string) => void; onQuit?: () => void };

export const SavedPages = ({ language, pages, canContinue, onPlay, onHome, onRemove, onQuit }: SavedPagesProps) => {
  const text = TEXT[language];
  const [print, setPrint] = useState<string>();
  const [asking, setAsking] = useState<string>();

  const startPrint = async (page: Page) => setPrint((await renderPage(page, 3200, "#ffffff")).toDataURL("image/png"));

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
      <ul>
        {pages.map((page) => (
          <li key={page.id}>
            <Preview label={`${text.pageFrom} ${new Date(page.at).toLocaleString(language === "sr" ? "sr-Latn-RS" : "en-GB")}`} page={page} />
            <div>
              <button onClick={() => downloadPage(page, "png")} type="button">{text.savePng}</button>
              <button onClick={() => downloadPage(page, "jpeg")} type="button">{text.saveJpeg}</button>
              <button onClick={() => downloadPage(page, "svg")} type="button">{text.saveSvg}</button>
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
