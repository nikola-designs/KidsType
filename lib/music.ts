/** Simple instruments, made in the browser. `strike` plays one key, bar, string or drum. */
export type Instrument = "piano" | "xylophone" | "guitar" | "drums" | "shaker";
export const INSTRUMENTS: Instrument[] = ["piano", "xylophone", "guitar", "drums", "shaker"];

const PIANO = Array.from({ length: 17 }, (_, i) => 60 + i); // C4 to E5
const BARS = [60, 62, 64, 65, 67, 69, 71, 72];
const STRINGS = [52, 57, 62, 67, 71, 76];
export const NOTES: Record<Instrument, number[]> = { piano: PIANO, xylophone: BARS, guitar: STRINGS, drums: [0, 1, 2, 3, 4], shaker: [0, 1] };
export const isBlack = (midi: number) => [1, 3, 6, 8, 10].includes(midi % 12);
const WHITE = PIANO.map((midi, i) => ({ midi, i })).filter(({ midi }) => !isBlack(midi)).map(({ i }) => i);

/** The computer keyboard plays the open instrument too, rising from left to right. */
export const keyToNote = (instrument: Instrument, key: string) => {
  const rows = ["1234567890", "qwertzuiopšđ", "asdfghjklčćž", "yxcvbnm,.-"];
  const row = rows.find((letters) => letters.includes(key.toLowerCase()));
  const place = row ? row.indexOf(key.toLowerCase()) : key.length + (key.codePointAt(0) ?? 0);
  return instrument === "piano" ? WHITE[place % WHITE.length] : place % NOTES[instrument].length;
};

/** Public-domain tunes: [midi note, beats]. */
type Tune = { beat: number; notes: [number, number][] };
const read = (text: string): [number, number][] => text.trim().split(/\s+/).map((part) => {
  const [note, beats] = part.split(":");
  return [Number(note), Number(beats ?? 1)];
});
export const TUNES: Tune[] = [
  { beat: 0.42, notes: read("60 60 67 67 69 69 67:2 65 65 64 64 62 62 60:2 67 67 65 65 64 64 62:2 67 67 65 65 64 64 62:2 60 60 67 67 69 69 67:2 65 65 64 64 62 62 60:2") },
  { beat: 0.4, notes: read("65 67 69 65 65 67 69 65 69 70 72:2 69 70 72:2 72:.5 74:.5 72:.5 70:.5 69 65 72:.5 74:.5 72:.5 70:.5 69 65 65 60 65:2 65 60 65:2") },
  { beat: 0.4, notes: read("64 64 65 67 67 65 64 62 60 60 62 64 64:1.5 62:.5 62:2 64 64 65 67 67 65 64 62 60 60 62 64 62:1.5 60:.5 60:2") },
  { beat: 0.34, notes: read("64 64 64:2 64 64 64:2 64 67 60:1.5 62:.5 64:4 65 65 65:1.5 65:.5 65 64 64 64:.5 64:.5 64 62 62 64 62:2 67:2 64 64 64:2 64 64 64:2 64 67 60:1.5 62:.5 64:4 65 65 65:1.5 65:.5 65 64 64 64:.5 64:.5 67 67 65 62 60:4") }
];

const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

const tone = (audio: BaseAudioContext, out: AudioNode, at: number, wave: OscillatorType, from: number, to: number, length: number, level: number) => {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(from, at);
  if (to !== from) oscillator.frequency.exponentialRampToValueAtTime(to, at + length * 0.7);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(level, at + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  oscillator.connect(gain).connect(out);
  oscillator.start(at);
  oscillator.stop(at + length + 0.03);
};

let hiss: AudioBuffer | null = null;
const noise = (audio: BaseAudioContext, out: AudioNode, at: number, type: BiquadFilterType, frequency: number, length: number, level: number, attack = 0.002) => {
  if (!hiss || hiss.sampleRate !== audio.sampleRate) {
    hiss = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const samples = hiss.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
  }
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = hiss;
  filter.type = type;
  filter.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(level, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(filter).connect(gain).connect(out);
  source.start(at, Math.random() * 0.5);
  source.stop(at + length + 0.03);
};

/** A plucked string: a burst of noise going round a short loop until it settles into a note. */
const plucked = new Map<number, AudioBuffer>();
const pluck = (audio: BaseAudioContext, out: AudioNode, at: number, midi: number) => {
  let buffer = plucked.get(midi);
  if (!buffer) {
    const rate = audio.sampleRate;
    buffer = audio.createBuffer(1, rate * 1.6, rate);
    const samples = buffer.getChannelData(0);
    const period = Math.round(rate / hertz(midi));
    const loop = Float32Array.from({ length: period }, () => Math.random() * 2 - 1);
    for (let i = 0; i < samples.length; i += 1) {
      const next = (i + 1) % period;
      samples[i] = loop[i % period] * Math.min(1, (samples.length - i) / (rate * 0.2));
      loop[i % period] = (loop[i % period] + loop[next]) * 0.498;
    }
    plucked.set(midi, buffer);
  }
  const source = audio.createBufferSource();
  const gain = audio.createGain();
  source.buffer = buffer;
  gain.gain.value = 0.75;
  source.connect(gain).connect(out);
  source.start(at);
};

const DRUMS: ((audio: BaseAudioContext, out: AudioNode, at: number) => void)[] = [
  (a, o, t) => { tone(a, o, t, "sine", 170, 48, 0.4, 1.2); noise(a, o, t, "lowpass", 900, 0.05, 0.4); },
  (a, o, t) => { noise(a, o, t, "highpass", 1400, 0.2, 0.55); tone(a, o, t, "triangle", 210, 160, 0.13, 0.5); },
  (a, o, t) => tone(a, o, t, "sine", 260, 120, 0.38, 0.9),
  (a, o, t) => noise(a, o, t, "highpass", 7500, 0.09, 0.42),
  (a, o, t) => { noise(a, o, t, "highpass", 5200, 1.2, 0.36); tone(a, o, t, "square", 523, 520, 0.3, 0.02); }
];

export const playMidi = (audio: BaseAudioContext, out: AudioNode, instrument: Instrument, midi: number, delay = 0) => {
  const at = audio.currentTime + delay;
  const pitch = hertz(midi);
  if (instrument === "guitar") pluck(audio, out, at, midi);
  else if (instrument === "piano") {
    [[1, 0.4, 1.3], [2, 0.16, 0.8], [3, 0.07, 0.5], [4.02, 0.03, 0.3]].forEach(([ratio, level, length]) => tone(audio, out, at, ratio === 1 ? "triangle" : "sine", pitch * ratio, pitch * ratio, length, level));
  } else {
    tone(audio, out, at, "sine", pitch * 2, pitch * 2, 0.55, 0.42);
    tone(audio, out, at, "sine", pitch * 8, pitch * 8, 0.1, 0.12);
  }
};

export const strike = (audio: BaseAudioContext, out: AudioNode, instrument: Instrument, index: number, delay = 0) => {
  const at = audio.currentTime + delay;
  if (instrument === "drums") DRUMS[index](audio, out, at);
  else if (instrument === "shaker") {
    noise(audio, out, at, "bandpass", index ? 7200 : 5400, 0.11, 1.1, 0.025);
    noise(audio, out, at + 0.06, "bandpass", index ? 8200 : 6300, 0.07, 0.5, 0.015);
  } else playMidi(audio, out, instrument, NOTES[instrument][index], delay);
};
