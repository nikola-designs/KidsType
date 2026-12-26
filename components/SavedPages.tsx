"use client";

import { useEffect, useState } from "react";
import { downloadPage, renderPage } from "@/lib/export";
import type { Page } from "@/lib/page";

const Preview = ({ page }: { page: Page }) => {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let live = true;
    void renderPage(page, 900).then((canvas) => live && setSrc(canvas.toDataURL("image/jpeg", 0.85)));
    return () => { live = false; };
  }, [page]);
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img alt={`Page from ${new Date(page.at).toLocaleString("en-GB")}`} src={src} /> : <div className="loading" style={{ aspectRatio: page.width / page.height }} />;
};

type SavedPagesProps = { pages: Page[]; canContinue: boolean; onPlay: () => void; onHome: () => void; onRemove: (id: string) => void };

export const SavedPages = ({ pages, canContinue, onPlay, onHome, onRemove }: SavedPagesProps) => {
  const [print, setPrint] = useState<string>();
  const [asking, setAsking] = useState<string>();

  const startPrint = async (page: Page) => setPrint((await renderPage(page, 3200, "#ffffff")).toDataURL("image/png"));

  return (
    <main className="pages">
      <header>
        <h1>{pages.length ? "Their pages" : "No pages yet"}</h1>
        <nav>
          <button onClick={onHome} type="button">Finish</button>
          <button className="primary" onClick={onPlay} type="button">{canContinue ? "Keep playing" : "Start playing"}</button>
        </nav>
      </header>
      <p>{pages.length ? "Save the ones you love, or print them for the fridge. Pages stay in this browser until you delete them." : "Whatever they type and draw will be kept here for you."}</p>
      <ul>
        {pages.map((page) => (
          <li key={page.id}>
            <Preview page={page} />
            <div>
              <button onClick={() => downloadPage(page, "png")} type="button">Save PNG</button>
              <button onClick={() => downloadPage(page, "jpeg")} type="button">Save JPEG</button>
              <button onClick={() => startPrint(page)} type="button">Print</button>
              <button className="remove" onClick={() => (asking === page.id ? onRemove(page.id) : setAsking(page.id))} type="button">
                {asking === page.id ? "Delete for good?" : "Delete"}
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
