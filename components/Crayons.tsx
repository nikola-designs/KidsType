import { CRAYONS } from "@/lib/palette";
import { TEXT, type Language } from "@/lib/i18n";

type CrayonsProps = { language: Language; hidden: boolean; color: string | null; onPick: (color: string | null) => void; onNewPage: () => void };

export const Crayons = ({ language, hidden, color, onPick, onNewPage }: CrayonsProps) => (
  <div className="tray" onContextMenu={(event) => event.preventDefault()}>
    <div className={`crayons ${hidden ? "away" : ""}`}>
      {CRAYONS.map(({ color: shade, ...name }) => (
        <button aria-label={`${name[language]} ${TEXT[language].crayon}`} aria-pressed={color === shade} key={shade} onClick={() => onPick(shade)} tabIndex={-1} type="button">
          <svg viewBox="0 0 56 150">
            <path d="M20 6q8-8 16 0l9 34H11z" fill={shade} />
            <rect fill={shade} height="130" rx="7" width="52" x="2" y="36" />
            <path d="M2 58h52v92H2z" fill="#fff" opacity=".28" />
            <path d="M2 66h52M2 74h52" stroke={shade} strokeWidth="3" />
          </svg>
        </button>
      ))}
      <button aria-label={TEXT[language].eraser} aria-pressed={color === null} onClick={() => onPick(null)} tabIndex={-1} type="button">
        <svg viewBox="0 0 56 150">
          <path d="M2 34Q2 8 28 8t26 26v34H2z" fill="#fff7e6" />
          <rect fill="#1c3226" height="90" width="52" x="2" y="62" />
          <path d="M2 76h52" stroke="#fff7e6" strokeWidth="4" />
        </svg>
      </button>
    </div>
    <button aria-label={TEXT[language].newPage} className="new-page" onClick={onNewPage} tabIndex={-1} type="button">
      <svg viewBox="0 0 80 92">
        <path d="M10 4h42l20 20v60q0 6-6 6H10q-6 0-6-6V10q0-6 6-6z" fill="#fff" />
        <path d="M52 4l20 20H58q-6 0-6-6z" fill="#a9c39d" />
        <path d="M38 40v32M22 56h32" stroke="#1c3226" strokeLinecap="round" strokeWidth="8" />
      </svg>
    </button>
  </div>
);
