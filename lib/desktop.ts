/** The desktop app adds this bridge. On the web it is missing. */
type Bridge = {
  platform: "mac" | "win"; play: (on: boolean) => Promise<void>; quit: () => void;
  canLock: () => Promise<boolean>; allowLock: () => void; onKey: (listener: (key: string) => void) => () => void;
};
declare global {
  interface Window { kidsDesktop?: Bridge }
}
export const desktop = () => (typeof window === "undefined" ? undefined : window.kidsDesktop);

const LATEST = "https://github.com/nikola-designs/KidsType/releases/latest/download";
export const DOWNLOADS = { mac: `${LATEST}/Kids-Type-Mac.dmg`, win: `${LATEST}/Kids-Type-Windows.exe` };
