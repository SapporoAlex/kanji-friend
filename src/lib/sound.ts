let ctx: AudioContext | null = null;

function getContext(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, startTime: number, duration: number, type: OscillatorType, peakGain: number, glideTo?: number) {
  const audio = getContext();
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const t0 = audio.currentTime + startTime;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);

  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);

  osc.connect(gain).connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/** Bright ascending three-note chime. */
export function playCorrect() {
  tone(1046.5, 0, 0.11, "sine", 0.22); // C6
  tone(1318.51, 0.08, 0.11, "sine", 0.22); // E6
  tone(1567.98, 0.16, 0.16, "sine", 0.24); // G6
}

/** Cute, soft descending "boo boo" — a gentle womp, not a harsh buzz. */
export function playWrong() {
  tone(220, 0, 0.16, "triangle", 0.18, 196); // A3 dips to G3
  tone(185, 0.15, 0.22, "triangle", 0.16, 164.81); // F#3 dips to E3
}
