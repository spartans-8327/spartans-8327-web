// Buzzer de Talos con Web Audio. Se crea al primer toque (los navegadores
// exigen un gesto). Si no hay Web Audio, simplemente no suena.
let ctx: AudioContext | null = null;
let osc: OscillatorNode | null = null;
let gain: GainNode | null = null;

export function unlockAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    ctx = null;
  }
}

export function setBuzzer(freq: number) {
  if (!ctx) return;
  try {
    if (freq <= 0) {
      if (osc) {
        osc.stop();
        osc.disconnect();
        osc = null;
      }
      return;
    }
    if (!osc) {
      osc = ctx.createOscillator();
      gain = ctx.createGain();
      gain.gain.value = 0.06;
      osc.type = "square";
      osc.connect(gain).connect(ctx.destination);
      osc.start();
    }
    osc.frequency.value = freq;
  } catch {
    /* sin sonido */
  }
}
