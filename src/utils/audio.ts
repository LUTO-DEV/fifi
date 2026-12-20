let ctx: AudioContext | undefined,
  last = 0,
  combo = 0;
export function enable() {
  if (!window.AudioContext) return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
}
export function playSound(k: string) {
  if (!ctx) return;
  const now = ctx.currentTime;
  function tone(
    hz: number,
    end: number,
    duration: number,
    delay = 0,
    volume = 0.09,
  ) {
    if (!ctx) return;
    const start = now + delay,
      osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(hz, start);
    osc.frequency.exponentialRampToValueAtTime(end, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.01);
  }
  if (k === "chip") {
    combo = now - last < 0.58 ? (combo + 1) % 8 : 0;
    last = now;
    const hz = 659 * 2 ** (combo / 12);
    tone(hz, hz, 0.29);
    tone(hz * 1.5, hz * 1.5, 0.23, 0.04, 0.042);
  } else if (k === "jump") tone(246, 830, 0.29);
  else if (k === "turn" || k === "slide") tone(375, 58, 0.16, 0, 0.049);
  else if (k === "hit" || k === "crash") {
    tone(172, 32, 0.45, 0, 0.2);
    tone(264, 68, 0.32, 0.06);
  } else if (k === "click") tone(550, 710, 0.12);
  else
    [523, 659, 784, 1047, 1319, 1568]
      .slice(0, k === "party" ? 6 : 3)
      .forEach((v, i) => tone(v, v, 0.51, 0.1 * i));
}
