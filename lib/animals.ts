import type { Picture } from "./art";

/**
 * Animal voices, made in the browser: a buzzing source shaped by moving filters,
 * the way a throat and mouth shape a voice. Curves are [position 0..1, hertz].
 */
type Curve = [number, number][];
type Cry = {
  at?: number; length: number; pitch: Curve; mouth?: { curve: Curve; q: number; level: number }[];
  wave?: OscillatorType; breath?: number; tremble?: { speed: number; depth: number }; level: number; attack?: number;
};

const bark = (at: number, size: number): Cry => ({
  at, length: 0.19, pitch: [[0, 210 * size], [0.25, 430 * size], [1, 150 * size]], breath: 0.55, level: 1.5, attack: 0.012,
  mouth: [{ curve: [[0, 480], [0.3, 1050], [1, 460]], q: 2.5, level: 1 }, { curve: [[0, 1500], [0.3, 2100], [1, 1300]], q: 4, level: 0.55 }]
});
const quack = (at: number, length: number): Cry => ({
  at, length, pitch: [[0, 300], [0.2, 370], [1, 235]], breath: 0.12, level: 1.5, attack: 0.012,
  mouth: [{ curve: [[0, 950], [0.4, 1250], [1, 900]], q: 6, level: 1 }, { curve: [[0, 2500], [1, 2100]], q: 7, level: 0.8 }]
});
const ribbit = (at: number): Cry => ({
  at, length: 0.3, pitch: [[0, 105], [0.6, 135], [1, 210]], tremble: { speed: 34, depth: 0.85 }, breath: 0.1, level: 3.2,
  mouth: [{ curve: [[0, 520], [0.6, 800], [1, 1500]], q: 5, level: 1 }, { curve: [[0, 1800], [1, 2400]], q: 6, level: 0.5 }]
});
const oink = (at: number): Cry => ({
  at, length: 0.27, pitch: [[0, 150], [0.45, 210], [1, 390]], tremble: { speed: 48, depth: 0.7 }, breath: 0.8, level: 2.3,
  mouth: [{ curve: [[0, 600], [0.5, 900], [1, 1900]], q: 4, level: 1 }, { curve: [[0, 2100], [1, 2900]], q: 5, level: 0.5 }]
});
const chirp = (at: number, low: number, high: number): Cry => ({
  at, length: 0.11, wave: "sine", pitch: [[0, low], [0.45, high], [1, low * 1.1]], level: 0.3
});
const bubble = (at: number, from: number): Cry => ({ at, length: 0.1, wave: "sine", pitch: [[0, from], [1, from * 2.6]], level: 0.5 });
const honk = (at: number, length: number): Cry[] =>
  [392, 494].map((tone) => ({ at, length, wave: "square", pitch: [[0, tone], [1, tone]], level: 0.16, attack: 0.012 }));

const VOICES: Partial<Record<Picture, Cry[]>> = {
  dog: [bark(0, 1), bark(0.3, 1.08), bark(0.72, 0.96)],
  cat: [{
    length: 0.9, pitch: [[0, 430], [0.25, 690], [0.55, 640], [1, 370]], breath: 0.04, level: 1.3, attack: 0.09,
    mouth: [{ curve: [[0, 420], [0.4, 1450], [0.65, 1150], [1, 480]], q: 4, level: 1 }, { curve: [[0, 2700], [0.4, 2900], [1, 1300]], q: 6, level: 0.6 }]
  }],
  duck: [quack(0, 0.2), quack(0.25, 0.16), quack(0.46, 0.16)],
  bird: [chirp(0, 2500, 3900), chirp(0.15, 2700, 4300), chirp(0.38, 2300, 3500), chirp(0.52, 2900, 4500), chirp(0.65, 2900, 4500)],
  cow: [{
    length: 1.35, pitch: [[0, 105], [0.3, 172], [0.7, 160], [1, 100]], breath: 0.03, level: 1.7, attack: 0.16,
    mouth: [{ curve: [[0, 260], [0.35, 620], [0.8, 520], [1, 280]], q: 3, level: 1 }, { curve: [[0, 750], [0.4, 1080], [1, 700]], q: 5, level: 0.6 }]
  }],
  pig: [oink(0), oink(0.36)],
  sheep: [{
    length: 1, pitch: [[0, 300], [0.15, 345], [1, 290]], tremble: { speed: 9.5, depth: 0.62 }, breath: 0.08, level: 1.6, attack: 0.05,
    mouth: [{ curve: [[0, 500], [0.15, 850], [1, 780]], q: 4, level: 1 }, { curve: [[0, 1500], [0.2, 1850], [1, 1750]], q: 6, level: 0.8 }]
  }],
  frog: [ribbit(0), ribbit(0.42)],
  bee: [{
    length: 1.25, pitch: [[0, 170], [0.3, 235], [0.55, 200], [0.8, 250], [1, 165]], tremble: { speed: 21, depth: 0.3 }, level: 0.9, attack: 0.2,
    mouth: [{ curve: [[0, 500], [1, 500]], q: 1, level: 1 }, { curve: [[0, 1800], [1, 2200]], q: 1.5, level: 0.7 }]
  }],
  fish: [bubble(0, 330), bubble(0.13, 420), bubble(0.3, 360), bubble(0.42, 520)],
  octopus: [bubble(0, 230), bubble(0.12, 300), bubble(0.24, 260), bubble(0.4, 340), bubble(0.5, 420)],
  car: [...honk(0, 0.16), ...honk(0.24, 0.36)]
};

export const hasVoice = (picture: Picture) => picture in VOICES;

/** Seconds until the voice is done, so the spoken word can follow it. */
export const voiceLength = (picture: Picture) => Math.max(0, ...(VOICES[picture] ?? []).map((cry) => (cry.at ?? 0) + cry.length));

const follow = (param: AudioParam, curve: Curve, start: number, length: number) => {
  param.setValueAtTime(curve[0][1], start);
  curve.slice(1).forEach(([position, value]) => param.linearRampToValueAtTime(value, start + position * length));
};

export const playVoice = (audio: BaseAudioContext, out: AudioNode, picture: Picture, delay = 0) => {
  for (const cry of VOICES[picture] ?? []) {
    const start = audio.currentTime + delay + (cry.at ?? 0);
    const end = start + cry.length;
    const envelope = audio.createGain();
    const attack = cry.attack ?? 0.02;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(cry.level, start + attack);
    envelope.gain.setValueAtTime(cry.level, start + Math.max(attack, cry.length * 0.55));
    envelope.gain.linearRampToValueAtTime(0, end);
    envelope.connect(out);

    let target: AudioNode = envelope;
    if (cry.tremble) {
      const shake = audio.createGain();
      const lfo = audio.createOscillator();
      const depth = audio.createGain();
      shake.gain.value = 1 - cry.tremble.depth / 2;
      depth.gain.value = cry.tremble.depth / 2;
      lfo.frequency.value = cry.tremble.speed;
      lfo.connect(depth).connect(shake.gain);
      lfo.start(start);
      lfo.stop(end);
      shake.connect(envelope);
      target = shake;
    }

    const sources: AudioNode[] = [];
    const tone = audio.createOscillator();
    tone.type = cry.wave ?? "sawtooth";
    follow(tone.frequency, cry.pitch, start, cry.length);
    tone.start(start);
    tone.stop(end);
    sources.push(tone);
    if (cry.breath) {
      const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * cry.length), audio.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i += 1) samples[i] = (Math.random() * 2 - 1) * cry.breath;
      const noise = audio.createBufferSource();
      noise.buffer = buffer;
      noise.start(start);
      sources.push(noise);
    }
    if (!cry.mouth) sources.forEach((source) => source.connect(target));
    cry.mouth?.forEach(({ curve, q, level }) => {
      const filter = audio.createBiquadFilter();
      const gain = audio.createGain();
      filter.type = "bandpass";
      filter.Q.value = q;
      gain.gain.value = level;
      follow(filter.frequency, curve, start, cry.length);
      sources.forEach((source) => source.connect(filter));
      filter.connect(gain).connect(target);
    });
  }
};
