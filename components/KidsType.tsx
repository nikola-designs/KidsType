"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Playground } from "./Playground";
import { SavedPages } from "./SavedPages";
import { StartScreen } from "./StartScreen";
import { FONT, forgetWidths, isBlank, loadPages, storePages, type Page } from "@/lib/page";
import { setMuted as muteSound, wakeSound } from "@/lib/sound";

type LockableKeyboard = { lock?: () => Promise<void>; unlock?: () => void };
const keyboard = () => (navigator as Navigator & { keyboard?: LockableKeyboard }).keyboard;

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
};

export const KidsType = () => {
  const [screen, setScreen] = useState<"start" | "play" | "pages">("start");
  const [pages, setPages] = useState<Page[]>([]);
  const [muted, setMuted] = useState(false);
  const [device, setDevice] = useState({ keys: ["Ctrl", "Shift", "U"], touch: false });
  const current = useRef<Page | null>(null);

  useEffect(() => {
    setPages(loadPages());
    setDevice({
      keys: /Mac|iPhone|iPad/.test(navigator.platform) ? ["⌘", "Shift", "U"] : ["Ctrl", "Shift", "U"],
      touch: window.matchMedia("(pointer: coarse) and (hover: none)").matches
    });
    void document.fonts.load(`800 100px ${FONT}`).then(forgetWidths);
  }, []);

  const save = useCallback((page: Page) => {
    setPages((all) => {
      const next = [page, ...all.filter((other) => other.id !== page.id)].sort((a, b) => b.at - a.at);
      storePages(next);
      return next;
    });
  }, []);

  const play = async () => {
    wakeSound();
    await Promise.all([closeDoor(), document.fonts.load(`800 100px ${FONT}`)]);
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

  if (screen === "play") {
    return <Playground onResume={closeDoor} onSave={save} onUnlock={unlock} start={current.current} touch={device.touch} unlockKeys={device.keys} />;
  }
  if (screen === "pages") {
    return (
      <SavedPages
        canContinue={current.current !== null}
        onHome={() => { current.current = null; setScreen("start"); }}
        onPlay={play}
        onRemove={remove}
        pages={pages}
      />
    );
  }
  return (
    <StartScreen
      keys={device.keys}
      muted={muted}
      onMute={() => { muteSound(!muted); setMuted(!muted); }}
      onPages={() => setScreen("pages")}
      onStart={play}
      saved={pages.length}
      touch={device.touch}
    />
  );
};
