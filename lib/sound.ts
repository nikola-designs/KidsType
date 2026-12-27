import { hasVoice, playVoice, voiceLength } from "./animals";
import type { Picture } from "./art";
import type { Language } from "./i18n";
import { playMidi, strike, TUNES as SONGS, type Instrument } from "./music";
import { recordingName } from "./words";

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
  if (value) {
    hush();
    quietTrack?.pause();
  }
};

const build = () => {
  audio = new AudioContext();
  const master = audio.createGain();
  const limiter = audio.createDynamicsCompressor();
  master.gain.value = 0.5;
  master.connect(limiter).connect(audio.destination);
  out = master;
};

/** Half a second of silence, as a real sound file. */
const silence = () => {
  const samples = 22050;
  const view = new DataView(new ArrayBuffer(44 + samples * 2));
  const word = (at: number, text: string) => [...text].forEach((letter, k) => view.setUint8(at + k, letter.charCodeAt(0)));
  word(0, "RIFF"); view.setUint32(4, 36 + samples * 2, true); word(8, "WAVEfmt "); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, 44100, true); view.setUint32(28, 88200, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true); word(36, "data"); view.setUint32(40, samples * 2, true);
  return URL.createObjectURL(new Blob([view.buffer], { type: "audio/wav" }));
};

const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);

let quietTrack: HTMLAudioElement | null = null;
let speechReady = false;

/**
 * On an iPhone or iPad, generated sound alone may never reach the speaker: the silent switch mutes it, and in Chrome,
 * which is Safari's engine inside another app, it can report "running" and stay silent until a real sound file plays.
 * So a silent file plays along on every one of them, and newer versions are also told that this page plays media.
 */
const chooseSpeaker = () => {
  if (!isApple()) return;
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (session && session.type !== "playback") session.type = "playback";
  if (!quietTrack) {
    quietTrack = new Audio(silence());
    quietTrack.loop = true;
    quietTrack.setAttribute("playsinline", "");
  }
  if (quietTrack.paused) void quietTrack.play().catch(() => {});
};

/** False during the first half of a touch, when a phone does not yet allow sound. */
const allowed = () => navigator.userActivation?.isActive ?? true;

let checked = { clock: -1, at: 0 };

/** Must run inside a real touch, click or key press: browsers keep sound off until then. */
export const wakeSound = () => {
  try {
    if (!muted) chooseSpeaker();
    // After a phone call or a locked screen, Safari may say it is running while its clock stands still. Then start afresh.
    const stuck = audio?.state === "running" && audio.currentTime === checked.clock && performance.now() - checked.at > 600;
    if (audio && (stuck || audio.state === "closed")) {
      void audio.close().catch(() => {});
      audio = null;
    }
    if (!audio) {
      // Sound set up before the touch counts can stay silent for good on an iPhone.
      if (isApple() && !allowed()) return;
      build();
      const first = audio!.createBufferSource();
      first.buffer = audio!.createBuffer(1, 1, audio!.sampleRate);
      first.connect(audio!.destination);
      first.start();
    }
    if (audio!.state !== "running") void audio!.resume().catch(() => {});
    checked = { clock: audio!.currentTime, at: performance.now() };
    // Safari on phones lets a page speak later only if it has spoken once during a touch. Only English uses this voice.
    if (!speechReady && allowed() && document.documentElement.lang === "en" && navigator.maxTouchPoints > 0 && "speechSynthesis" in window) {
      speechReady = true;
      const first = new SpeechSynthesisUtterance(" ");
      first.volume = 0;
      window.speechSynthesis.speak(first);
    }
  } catch {
    audio = null;
  }
};

/** For the sound check page. */
export const soundReport = () => ({
  state: audio?.state ?? "nema", clock: audio ? audio.currentTime.toFixed(1) : "0", file: quietTrack ? (quietTrack.paused ? "stoji" : "svira") : "nema",
  session: (navigator as Navigator & { audioSession?: { type: string } }).audioSession?.type ?? "nema"
});

/** Keeps sound awake: phones put it to sleep when the page is hidden, and wake it only on a finished touch. */
export const keepSoundAwake = () => {
  const gestures = ["touchend", "pointerup", "click", "keydown"];
  const show = () => {
    if (document.hidden) quietTrack?.pause();
    else if (audio && audio.state !== "running") void audio.resume().catch(() => {});
  };
  gestures.forEach((name) => window.addEventListener(name, wakeSound, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", show);
  return () => {
    gestures.forEach((name) => window.removeEventListener(name, wakeSound, { capture: true }));
    document.removeEventListener("visibilitychange", show);
  };
};

/** Plays now, or a moment later if sound is still waking up. Anything older than a second is dropped, so it never arrives in a burst. */
const whenAwake = (play: (audio: AudioContext) => void) => {
  if (!audio || muted) return;
  if (audio.state === "running") {
    play(audio);
    return;
  }
  const asked = performance.now();
  const waiting = audio;
  const ready = () => {
    if (waiting.state !== "running") return;
    waiting.removeEventListener("statechange", ready);
    if (waiting === audio && !muted && performance.now() - asked < 1000) play(waiting);
  };
  waiting.addEventListener("statechange", ready);
  void waiting.resume().catch(() => {});
};

const note = (frequency: number, voice: Voice, delay = 0, level = 0.32) => whenAwake((audio) => {
  const start = audio.currentTime + delay;
  [[1, 1], [voice.overtone, voice.mix]].forEach(([ratio, share]) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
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
});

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

/** Real recordings for Serbian, because most computers have no Serbian voice of their own. */
const recordings = new Map<string, Promise<AudioBuffer | null>>();
const recording = (word: string) => {
  const name = recordingName(word);
  let clip = recordings.get(name);
  if (!clip) {
    clip = fetch(`/speech/sr/${name}.mp3`)
      .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(name))))
      .then((data) => audio!.decodeAudioData(data))
      .catch(() => {
        recordings.delete(name);
        return null;
      });
    recordings.set(name, clip);
  }
  return clip;
};

let spoken: AudioBufferSourceNode | null = null;
let speechTimer: number | undefined;
const hush = () => {
  window.clearTimeout(speechTimer);
  window.speechSynthesis?.cancel();
  try {
    spoken?.stop();
  } catch {
    // It has already finished.
  }
  spoken = null;
};

const speak = async (word: string, language: Language, delay: number) => {
  hush();
  if (language === "sr") {
    if (!audio) return;
    const start = audio.currentTime + delay;
    const clip = await recording(word);
    if (!clip || muted) return;
    hush();
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    gain.gain.value = 1.9;
    source.buffer = clip;
    source.connect(gain).connect(out);
    source.start(Math.max(audio.currentTime, start));
    spoken = source;
    return;
  }
  if (!("speechSynthesis" in window)) return;
  const speech = new SpeechSynthesisUtterance(word);
  const voice = window.speechSynthesis.getVoices().find(({ lang }) => lang.toLowerCase().startsWith("en"));
  if (voice) speech.voice = voice;
  speech.lang = voice?.lang ?? "en-US";
  speech.rate = 0.8;
  speech.pitch = 1.25;
  speechTimer = window.setTimeout(() => !muted && window.speechSynthesis.speak(speech), delay * 1000);
};

/** Instruments */
export const playInstrument = (instrument: Instrument, index: number) => {
  whenAwake((audio) => strike(audio, out, instrument, index));
};

let songTimer: number | undefined;
export const stopSong = () => window.clearTimeout(songTimer);
/** Plays a whole tune on the open instrument. `onNote` lights up the matching key. */
export const playSong = (song: number, instrument: Instrument, onNote: (midi: number, step: number) => void, onEnd: () => void) => {
  stopSong();
  const { beat, notes } = SONGS[song];
  const step = (i: number) => {
    if (i >= notes.length) {
      onEnd();
      return;
    }
    const [midi, beats] = notes[i];
    whenAwake((audio) => {
      const melodic = instrument === "drums" || instrument === "shaker" ? "xylophone" : instrument;
      playMidi(audio, out, melodic, midi);
      if (melodic !== instrument) strike(audio, out, instrument, i % 2);
    });
    onNote(midi, i);
    songTimer = window.setTimeout(() => step(i + 1), beats * beat * 1000);
  };
  step(0);
};

/** The animal's own voice, or the car's horn. Returns false if the picture has none. */
export const playAnimal = (picture: Picture, delay = 0) => {
  if (!hasVoice(picture)) return false;
  whenAwake((audio) => playVoice(audio, out, picture, delay));
  return true;
};

export const playWord = (word: string, language: Language, picture?: Picture) => {
  if (muted) return;
  if (picture && playAnimal(picture, 0.35)) {
    void speak(word, language, 0.55 + voiceLength(picture));
    return;
  }
  [0, 2, 3, 5, 7].forEach((n, i) => note(SCALE[n + 2], VOICES[1], i * 0.075, 0.2));
  void speak(word, language, 0.35);
};
