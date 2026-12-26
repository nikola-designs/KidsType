import { Keys } from "./Keys";
import { ART, type Picture } from "@/lib/art";

const SCENE: Picture[] = ["tree", "house", "dog", "flower", "car", "duck", "cat", "ball", "apple"];

type StartScreenProps = { keys: string[]; touch: boolean; saved: number; muted: boolean; onStart: () => void; onPages: () => void; onMute: () => void };

export const StartScreen = ({ keys, touch, saved, muted, onStart, onPages, onMute }: StartScreenProps) => (
  <main className="start">
    <header>
      <strong>Kids Type</strong>
      <nav>
        {saved > 0 && <button onClick={onPages} type="button">Saved pages ({saved})</button>}
        <button aria-pressed={!muted} onClick={onMute} type="button">Sound {muted ? "off" : "on"}</button>
      </nav>
    </header>
    <section>
      <h1>Let them press every key.</h1>
      <p>A full-screen page where little hands can bang, type and draw, away from your files.</p>
      <div className="go">
        <button className="primary" onClick={onStart} type="button">Start playing</button>
        <p className="exit">{touch ? "To get out, press and hold the note at the top right." : <>To get out, hold <Keys keys={keys} /></>}</p>
      </div>
    </section>
    <div aria-hidden className="scene">
      {SCENE.map((name) => <svg dangerouslySetInnerHTML={{ __html: ART[name] }} key={name} viewBox="0 0 200 188" />)}
    </div>
  </main>
);
