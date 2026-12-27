"use client";

import { useState } from "react";
import { playTune, soundReport, wakeSound } from "@/lib/sound";

const beeps = (audio: AudioContext, out: AudioNode) => [523, 659, 784].forEach((frequency, i) => {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.frequency.value = frequency;
  gain.gain.value = 0.35;
  oscillator.connect(gain).connect(out);
  oscillator.start(audio.currentTime + 0.05 + i * 0.25);
  oscillator.stop(audio.currentTime + 0.25 + i * 0.25);
});

const direct = () => {
  const audio = new AudioContext();
  void audio.resume();
  beeps(audio, audio.destination);
};
const stream = () => {
  const audio = new AudioContext();
  const out = audio.createMediaStreamDestination();
  const player = new Audio();
  player.srcObject = out.stream;
  void audio.resume();
  void player.play();
  beeps(audio, out);
};

const TESTS: [name: string, play: () => void][] = [
  ["Zvuk iz igre", () => { wakeSound(); playTune(5); }],
  ["Direktan zvuk", direct],
  ["Zvuk preko plejera", stream],
  ["Snimljena reč", () => void new Audio("/speech/sr/pas.mp3").play()]
];

/** A plain page for finding out, on a real phone, which way of making sound reaches the speaker. */
export const SoundCheck = () => {
  const [heard, setHeard] = useState<Record<number, boolean>>({});
  const [report, setReport] = useState("");
  const play = (index: number) => {
    TESTS[index][1]();
    window.setTimeout(() => {
      const { state, clock, file, session } = soundReport();
      const system = navigator.userAgent.match(/(iPhone OS|CPU OS|Android) [\d_.]+/)?.[0].replaceAll("_", ".") ?? navigator.platform;
      const browser = navigator.userAgent.match(/(CriOS|Chrome|Version)\/[\d.]+/)?.[0] ?? "";
      setReport(`${system}, ${browser}, zvuk: ${state} ${clock}, datoteka: ${file}, sesija: ${session}`);
    }, 900);
  };
  return (
    <main className="sound-check">
      <h1>Provera zvuka</h1>
      <p>Pojačaj telefon, pa pusti redom sva četiri. Posle svakog označi da li si ga čuo, pa pošalji sliku ovog ekrana.</p>
      <ol>
        {TESTS.map(([name], i) => (
          <li key={name}>
            <button className="play-test" onClick={() => play(i)} type="button">{i + 1}. {name}</button>
            <button aria-pressed={heard[i] === true} onClick={() => setHeard({ ...heard, [i]: true })} type="button">Da</button>
            <button aria-pressed={heard[i] === false} onClick={() => setHeard({ ...heard, [i]: false })} type="button">Ne</button>
          </li>
        ))}
      </ol>
      <p className="report">{report}</p>
    </main>
  );
};
