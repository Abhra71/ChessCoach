// The coach's mouth for one sentence of voice (step 4, 30 Nov 2026): one shape for every 1/30 s, worked out from the
// sound itself and measured against this voice: quiet -> closed, the loudest quarter -> wide "aah", the brightest
// (s, t, ee sounds) -> "ee", the darkest -> "oh", the rest -> "ah". Shared by the app (rig.js) and the extension's
// hidden voice player (offscreen.js), which sends the shapes to chess.com with the sentence.
const KWMouth = (() => {
  let ctx = null;
  async function shapes(arrayBuffer) {
    ctx = ctx || new AudioContext();  // only to read the sound; nothing is played through it
    const buf = await ctx.decodeAudioData(arrayBuffer);
    const x = buf.getChannelData(0), hop = Math.floor(buf.sampleRate / 30), n = Math.floor(x.length / hop);
    const lvl = new Array(n), zc = new Array(n);
    for (let i = 0; i < n; i++) {
      let s = 0, z = 0;
      for (let j = i * hop + 1; j < (i + 1) * hop; j++) { s += x[j] * x[j]; if ((x[j] >= 0) !== (x[j - 1] >= 0)) z++; }
      lvl[i] = Math.sqrt(s / hop); zc[i] = z / hop;
    }
    const max = Math.max(...lvl) || 1;
    for (let i = 0; i < n; i++) lvl[i] = Math.round(lvl[i] / max * 1000) / 1000;
    const q = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))] || 0; };
    const on = lvl.map((l, i) => [l, zc[i]]).filter(([l]) => l >= 0.07);
    const WIDE = q(on.map(a => a[0]), 0.75), BRIGHT = q(on.map(a => a[1]), 0.84), DARK = q(on.map(a => a[1]), 0.16);
    const out = lvl.map((l, i) => l < 0.07 ? "neutral" : l < 0.16 ? "ah" : zc[i] > BRIGHT ? "ee" : l >= WIDE ? "aah" : zc[i] < DARK ? "oh" : "ah");
    for (let i = 1; i < out.length - 1; i++) if (out[i] !== out[i - 1] && out[i] !== out[i + 1]) out[i] = out[i - 1];  // no flicker
    return { shapes: out, level: lvl };
  }
  return { shapes };
})();
if (typeof window !== "undefined") window.KWMouth = KWMouth;
