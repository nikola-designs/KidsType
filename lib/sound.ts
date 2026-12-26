import { hasVoice, playVoice, voiceLength } from "./animals";
import type { Picture } from "./art";

/** All sounds are made in the browser. Notes come from one pentatonic scale, so mashing still sounds like music. */
const SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5];

type Voice = { wave: OscillatorType; overtone: number; mix: number; length: number; bend?: number };
const VOICES: Voice[] = [
  { wave: "sine", overtone: 4, mix: 0.25, length: 0.5 }, // marimba
  { wave: "sine", overtone: 2.76, mix: 0.4, length: 1.1 }, // bell
  { wave: "triangle", overtone: 2, mix: 0.3, length: 0.35 }, // pluck
  { wave: "sine", overtone: 1.5, mix: 0.1, length: 0.22, bend: 2.1 }, // bubble
  { wave: "triangle", overtone: 3, mix: 0.2, length: 0.4, bend: 0.55 } // boing
];

let audio: AudioContext | null = null;
let out: AudioNode;
let muted = false;
let lastNote = 4;
let lastVoice = 0;

export const setMuted = (value: boolean) => {
  muted = value;
  if (value) window.speechSynthesis?.cancel();
};

export const wakeSound = () => {
  try {
    if (!audio) {
      audio = new AudioContext();
      const master = audio.createGain();
      const limiter = audio.createDynamicsCompressor();
      master.gain.value = 0.5;
      master.connect(limiter).connect(audio.destination);
      out = master;
    }
    void audio.resume();
  } catch {
    audio = null;
  }
};

const note = (frequency: number, voice: Voice, delay = 0, level = 0.32) => {
  if (!audio || muted) return;
  const start = audio.currentTime + delay;
  [[1, 1], [voice.overtone, voice.mix]].forEach(([ratio, share]) => {
    const oscillator = audio!.createOscillator();
    const gain = audio!.createGain();
    const length = voice.length / (ratio > 1 ? 2 : 1);
    oscillator.type = voice.wave;
    oscillator.frequency.setValueAtTime(frequency * ratio, start);
    if (voice.bend) oscillator.frequency.exponentialRampToValueAtTime(frequency * ratio * voice.bend, start + length * 0.6);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(level * share, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain).connect(out);
    oscillator.start(start);
    oscillator.stop(start + length + 0.05);
  });
};

/** Never repeats the previous note or the previous instrument. */
export const playKey = () => {
  let step = Math.floor(Math.random() * 7) - 3;
  if (step === 0) step = 1;
  let next = lastNote + step;
  if (next < 0 || next >= SCALE.length) next = lastNote - step;
  lastNote = next;
  lastVoice = (lastVoice + 1 + Math.floor(Math.random() * (VOICES.length - 1))) % VOICES.length;
  note(SCALE[lastNote], VOICES[lastVoice]);
};

/** Escape and the F-keys: one short tune each, always the same, so a child can learn them. */
const TUNES: [notes: number[], voice: number, gap: number][] = [
  [[7, 5, 7, 5], 4, 0.11], [[0, 2, 4, 6, 8, 10], 3, 0.05], [[0, 1, 2, 3, 4, 5, 6], 1, 0.06], [[8, 6, 7], 0, 0.1],
  [[6, 8, 6, 8, 10], 2, 0.07], [[3, 6, 9], 3, 0.12], [[2, 2, 7, 2], 2, 0.09], [[1, 5, 1, 5], 3, 0.1],
  [[6, 5, 4, 3, 2, 1], 3, 0.06], [[5, 7, 9, 7], 0, 0.09], [[4, 5, 4, 5, 4, 5], 2, 0.05], [[2, 0, 3], 4, 0.13], [[5, 5, 7, 10], 1, 0.12]
];
export const playTune = (index: number) => {
  const [notes, voice, gap] = TUNES[index % TUNES.length];
  notes.forEach((n, i) => note(SCALE[n], VOICES[voice], i * gap, 0.24));
};

/** Shift, Ctrl, Alt, the Windows or Command key, and Caps Lock. */
export const playTrick = (index: number) =>
  [[0, 3, 6], [9, 6, 3, 0], [4, 5, 4], [6, 8, 10], [1, 4, 2, 5]][index % 5].forEach((n, i) => note(SCALE[n], VOICES[(index + 2) % 5], i * 0.07, 0.22));

export const playErase = () => note(330, { wave: "sine", overtone: 2, mix: 0.1, length: 0.18, bend: 0.5 });
export const playDraw = () => note(SCALE[5 + Math.floor(Math.random() * 6)], VOICES[0], 0, 0.06);
export const playPage = () => [0, 2, 4].forEach((n, i) => note(SCALE[n + 3], VOICES[2], i * 0.07, 0.2));

type Language = "en" | "sr";
const FAMILY = { en: ["en"], sr: ["sr", "hr", "bs"] };

const speak = (word: string, language: Language, delay: number) => {
  if (!("speechSynthesis" in window)) return;
  const voice = window.speechSynthesis.getVoices().find(({ lang }) => FAMILY[language].includes(lang.slice(0, 2).toLowerCase()));
  // Without a Serbian (or close) voice, silence is better than an English accent.
  if (language === "sr" && !voice) return;
  const speech = new SpeechSynthesisUtterance(word);
  if (voice) speech.voice = voice;
  speech.lang = voice?.lang ?? "en-US";
  speech.rate = 0.8;
  speech.pitch = 1.25;
  window.speechSynthesis.cancel();
  window.clearTimeout(speechTimer);
  speechTimer = window.setTimeout(() => !muted && window.speechSynthesis.speak(speech), delay * 1000);
};
let speechTimer: number | undefined;

/** The animal's own voice, or the car's horn. Returns false if the picture has none. */
export const playAnimal = (picture: Picture, delay = 0) => {
  if (!hasVoice(picture)) return false;
  if (audio && !muted) playVoice(audio, out, picture, delay);
  return true;
};

export const playWord = (word: string, language: Language, picture?: Picture) => {
  if (muted) return;
  if (picture && playAnimal(picture, 0.35)) {
    speak(word, language, 0.55 + voiceLength(picture));
    return;
  }
  [0, 2, 3, 5, 7].forEach((n, i) => note(SCALE[n + 2], VOICES[1], i * 0.075, 0.2));
  speak(word, language, 0.35);
};
