// Barcha ovozlar shu yerda yasaladi, tashqi fayl kerak emas
let ctx, out, noise, muted = false;
export function mute(v) { muted = v; if (out) out.gain.value = v ? 0 : .6; }
export function unlock() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = muted ? 0 : .6; out.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch { ctx = null; }
}
const ok = () => ctx && !muted && ctx.state === 'running';
function tone(f, t, dur, vol = .2, type = 'sine', to) {
  const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + dur);
  g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + dur); o.connect(g).connect(out); o.start(s); o.stop(s + dur + .05);
}
function hiss(t, dur, f, q, vol, to) {
  const b = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(), s = ctx.currentTime + t; b.buffer = noise; b.loop = true; l.type = 'bandpass'; l.Q.value = q; l.frequency.setValueAtTime(f, s); if (to) l.frequency.linearRampToValueAtTime(to, s + dur);
  g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(vol, s + Math.min(.12, dur * .3)); g.gain.linearRampToValueAtTime(.0001, s + dur); b.connect(l).connect(g).connect(out); b.start(s, Math.random()); b.stop(s + dur + .05);
}
let lastStir = 0;
export const play = {
  tap() { if (ok()) tone(620, 0, .07, .08, 'triangle'); },
  pour() { if (!ok()) return; hiss(1.2, 1.8, 700, 1.2, .3, 1500); for (let i = 0; i < 26; i++) tone(320 + i * 14 + Math.random() * 260, 1.25 + i * .065, .07, .07, 'sine', 700 + i * 22); },
  stir(speed) { if (!ok() || ctx.currentTime - lastStir < .11) return; lastStir = ctx.currentTime; hiss(0, .2, 1100 + Math.random() * 1500, .9, Math.min(.16, .04 + speed * .5)); },
  reveal(rare) { if (!ok()) return; (rare ? [523, 659, 784, 1047, 1319, 1568] : [523, 659, 784, 1047]).forEach((f, i) => { tone(f, i * .11, 1.3, .16); tone(f * 2.76, i * .11, .5, .035); }); },
  pop(gold) { if (ok()) gold ? [880, 1320].forEach((f, i) => tone(f, i * .07, .3, .16)) : tone(480 + Math.random() * 160, 0, .11, .17, 'sine', 900); },
  wrong() { if (ok()) tone(220, 0, .28, .14, 'triangle', 140); },
  boom() { if (!ok()) return; tone(110, 0, .5, .3, 'sine', 38); hiss(.02, .9, 900, .5, .2, 300); },
};
