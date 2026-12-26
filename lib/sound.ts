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

export const playErase = () => note(330, { wave: "sine", overtone: 2, mix: 0.1, length: 0.18, bend: 0.5 });
export const playDraw = () => note(SCALE[5 + Math.floor(Math.random() * 6)], VOICES[0], 0, 0.06);
export const playPage = () => [0, 2, 4].forEach((n, i) => note(SCALE[n + 3], VOICES[2], i * 0.07, 0.2));

export const playWord = (word: string, spoken: boolean) => {
  [0, 2, 3, 5, 7].forEach((n, i) => note(SCALE[n + 2], VOICES[1], i * 0.075, 0.2));
  if (!spoken || muted || !("speechSynthesis" in window)) return;
  const speech = new SpeechSynthesisUtterance(word);
  speech.lang = "en-US";
  speech.rate = 0.8;
  speech.pitch = 1.25;
  window.speechSynthesis.cancel();
  setTimeout(() => !muted && window.speechSynthesis.speak(speech), 350);
};
