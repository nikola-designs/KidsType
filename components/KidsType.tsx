"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Playground } from "./Playground";
import { SavedPages } from "./SavedPages";
import { StartScreen } from "./StartScreen";
import { desktop } from "@/lib/desktop";
import type { Language } from "@/lib/i18n";
import { forgetWidths, isBlank, LIMIT, loadFonts, loadPages, storePages, type Page } from "@/lib/page";
import { setMuted as muteSound, wakeSound } from "@/lib/sound";

type LockableKeyboard = { lock?: () => Promise<void>; unlock?: () => void };
const keyboard = () => (navigator as Navigator & { keyboard?: LockableKeyboard }).keyboard;
const LANGUAGE = "kids-type:language";

/** Full screen, and where the browser allows it (Chrome, Edge), system keys too. */
const closeDoor = async () => {
  try {
    await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    await keyboard()?.lock?.();
  } catch {
    // iPhone has no full screen for pages. Play still works.
  }
};

const openDoor = () => {
  keyboard()?.unlock?.();
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  void desktop()?.play(false);
};

export const KidsType = () => {
  const [screen, setScreen] = useState<"start" | "play" | "pages">("start");
  const [pages, setPages] = useState<Page[]>([]);
  const [muted, setMuted] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [device, setDevice] = useState({ system: "win" as "mac" | "win", touch: false, app: false });
  const [needsPermission, setNeedsPermission] = useState(false);
  const current = useRef<Page | null>(null);

  const speakLanguage = (next: Language) => {
    setLanguage(next);
    document.documentElement.lang = next === "sr" ? "sr-Latn" : "en";
  };

  useEffect(() => {
    setPages(loadPages());
    setDevice({
      system: /Mac|iPhone|iPad/.test(navigator.platform) ? "mac" : "win",
      touch: window.matchMedia("(pointer: coarse) and (hover: none)").matches,
      app: desktop() !== undefined
    });
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(LANGUAGE);
    } catch {
      // Private windows may refuse storage.
    }
    speakLanguage(saved === "sr" || saved === "en" ? saved : /^(sr|hr|bs|sh|cnr)\b/i.test(navigator.language) ? "sr" : "en");
    void loadFonts().then(forgetWidths);
  }, []);

  // Coming back from System Settings brings the window into focus, so the answer is checked again then.
  useEffect(() => {
    const check = () => void desktop()?.canLock().then((can) => setNeedsPermission(!can));
    check();
    window.addEventListener("focus", check);
    return () => window.removeEventListener("focus", check);
  }, []);

  const chooseLanguage = (next: Language) => {
    speakLanguage(next);
    try {
      localStorage.setItem(LANGUAGE, next);
    } catch {
      // The choice still holds until the page is closed.
    }
  };

  const save = useCallback((page: Page) => {
    setPages((all) => {
      const next = [page, ...all.filter((other) => other.id !== page.id)].sort((a, b) => b.at - a.at).slice(0, LIMIT);
      storePages(next);
      return next;
    });
  }, []);

  const play = async () => {
    wakeSound();
    await Promise.all([closeDoor(), desktop()?.play(true), loadFonts()]);
    forgetWidths();
    setScreen("play");
  };

  const unlock = useCallback((page: Page) => {
    openDoor();
    current.current = isBlank(page) ? null : page;
    if (!isBlank(page)) save(page);
    setScreen("pages");
  }, [save]);

  const remove = (id: string) => {
    if (current.current?.id === id) current.current = null;
    const next = pages.filter((page) => page.id !== id);
    setPages(next);
    storePages(next);
  };

  const quit = device.app ? () => desktop()?.quit() : undefined;

  if (screen === "play") {
    return <Playground language={language} onResume={closeDoor} onSave={save} onUnlock={unlock} start={current.current} touch={device.touch} />;
  }
  if (screen === "pages") {
    return (
      <SavedPages
        canContinue={current.current !== null}
        language={language}
        onHome={() => { current.current = null; setScreen("start"); }}
        onPlay={play}
        onQuit={quit}
        onRemove={remove}
        pages={pages}
      />
    );
  }
  return (
    <StartScreen
      language={language}
      muted={muted}
      onAllow={needsPermission ? () => desktop()?.allowLock() : undefined}
      onLanguage={chooseLanguage}
      onMute={() => { muteSound(!muted); setMuted(!muted); }}
      onPages={() => setScreen("pages")}
      onQuit={quit}
      onStart={play}
      saved={pages.length}
      system={device.system}
      touch={device.touch}
    />
  );
};
