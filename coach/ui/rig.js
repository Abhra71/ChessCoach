// The coaches, alive (step 4, 30 Nov 2026): drawn from the owner's own pictures (ChatGPT edits of each coach's
// portrait, packed by tools/make_coach_rig.py). The body is one picture per pose, all the same body with only the
// arm changed; the head sits on top and swaps whole drawings to talk and blink, so the hair never leaves the head.
// The mouth follows the real voice: each sentence's sound is read once (never re-routed, so the voice can't go
// silent) and turned into one mouth shape per 1/30 s, then followed by the playback time.
// KWRig.figure(coach, situation) gives the HTML; KWRig.wake(root) brings every figure inside to life.
const KWRig = (() => {
  const rigs = {}, live = new Set();
  const load = coach => rigs[coach] || (rigs[coach] = fetch(`/ui/coaches/${coach}/rig.json`).then(r => r.ok ? r.json() : null).catch(() => null));
  ["maya", "viktor"].forEach(load);
  // the situation the coach box asks for -> a gesture (poses in order, seconds each) and a head
  const GESTURE = {
    greet: [["wave-half", 0.14], ["wave-full", 0.24], ["wave-half", 0.18], ["wave-full", 0.24], ["wave-half", 0.18], ["wave-full", 0.3]],
    pleased: [["thumbs-start", 0.12], ["thumbs", 1.5]], explain: [["palm-start", 0.14], ["palm", 2.2]],
  };
  GESTURE.bye = GESTURE.greet; GESTURE.celebrate = GESTURE.encourage = GESTURE.pleased; GESTURE.point = GESTURE.warn = GESTURE.explain;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function figure(coach, situation = "calm") {
    return `<div class="kw-rig" data-coach="${coach}" data-situation="${situation}" aria-label="${coach}"></div>`;
  }

  async function build(el) {
    const coach = el.dataset.coach, R = await load(coach);
    if (!R || !el.isConnected) return false;
    const img = (dir, n, p) => `<img class="kw-rig-${dir}" data-n="${n}" src="/ui/coaches/${coach}/${dir === "b" ? "body" : "head"}-${dir === "b" ? n : n}.webp"
      style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px" alt="" draggable="false">`;
    el.innerHTML = `<div class="kw-rig-stage" style="width:${R.stage}px;height:${R.stage}px">
      <div class="kw-rig-body">${Object.entries(R.bodies).map(([n, p]) => img("b", n, p)).join("")}</div>
      <div class="kw-rig-pivot" style="transform-origin:${R.neck.x}px ${R.neck.y}px">${Object.entries(R.heads).map(([n, p]) => img("h", n, p)).join("")}</div></div>`;
    const stage = el.firstElementChild;
    const fit = () => { stage.style.transform = `scale(${(el.clientWidth || 150) / R.stage})`; };
    fit();
    const st = {
      el, R, coach, stage, fit, t0: performance.now() / 1000, gesture: GESTURE[el.dataset.situation] || null,
      thinking: el.dataset.situation === "thinking", body: el.querySelector(".kw-rig-body"), pivot: el.querySelector(".kw-rig-pivot"),
      bodies: Object.fromEntries([...el.querySelectorAll(".kw-rig-b")].map(i => [i.dataset.n, i])),
      heads: Object.fromEntries([...el.querySelectorAll(".kw-rig-h")].map(i => [i.dataset.n, i])),
      nextBlink: 1 + Math.random() * 3, shown: {},
    };
    live.add(st);
    return true;
  }

  function wake(root = document) {
    root.querySelectorAll(".kw-rig:not([data-awake])").forEach(el => { el.dataset.awake = "1"; build(el); });
    if (!raf) raf = requestAnimationFrame(tick);
  }

  // ---- the voice: one mouth shape per 1/30 s, worked out from the sentence's own sound ----
  let voice = null, actx = null;
  const VOICE_OF = { af_heart: "maya", am_michael: "viktor" };
  async function heard(audio, url, voiceName) {
    const coach = VOICE_OF[voiceName] || (voiceName && voiceName.startsWith("am_") ? "viktor" : "maya");
    const v = { audio, coach, shapes: null, level: null };
    voice = v;
    try {
      actx = actx || new AudioContext();  // only to read the sound; nothing is played through it
      const buf = await actx.decodeAudioData(await (await fetch(url)).arrayBuffer());
      const x = buf.getChannelData(0), hop = Math.floor(buf.sampleRate / 30), n = Math.floor(x.length / hop);
      const lvl = new Float32Array(n), zc = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        let s = 0, z = 0;
        for (let j = i * hop + 1; j < (i + 1) * hop; j++) { s += x[j] * x[j]; if ((x[j] >= 0) !== (x[j - 1] >= 0)) z++; }
        lvl[i] = Math.sqrt(s / hop); zc[i] = z / hop;
      }
      const max = Math.max(...lvl) || 1;
      for (let i = 0; i < n; i++) lvl[i] /= max;
      const voiced = [...lvl].map((l, i) => [l, zc[i]]).filter(([l]) => l >= 0.07);
      const q = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))] || 0; };
      const WIDE = q(voiced.map(a => a[0]), 0.75), BRIGHT = q(voiced.map(a => a[1]), 0.84), DARK = q(voiced.map(a => a[1]), 0.16);
      const shapes = [...lvl].map((l, i) => l < 0.07 ? "neutral" : l < 0.16 ? "ah" : zc[i] > BRIGHT ? "ee" : l >= WIDE ? "aah" : zc[i] < DARK ? "oh" : "ah");
      for (let i = 1; i < shapes.length - 1; i++) if (shapes[i] !== shapes[i - 1] && shapes[i] !== shapes[i + 1]) shapes[i] = shapes[i - 1];
      if (voice === v) { v.shapes = shapes; v.level = lvl; }
    } catch (e) { /* no mouth movement for this sentence; the voice itself is untouched */ }
  }

  // ---- every frame ----
  let raf = 0;
  const show = (st, group, name) => {
    if (st.shown[group] === name) return;
    const set = st[group];
    if (!set[name]) name = group === "heads" ? "neutral" : "rest";
    for (const [n, i] of Object.entries(set)) i.style.visibility = n === name ? "visible" : "hidden";
    st.shown[group] = name;
  };
  function tick(now) {
    raf = 0;
    const t = now / 1000;
    for (const st of live) {
      if (!st.el.isConnected) { live.delete(st); continue; }
      const age = t - st.t0;
      // the pose: the gesture once, played in order like hand-drawn animation, then resting
      let pose = "rest";
      if (st.gesture && !still) {
        let at = 0.35;
        for (const [p, d] of st.gesture) { if (age >= at && age < at + d) { pose = p; break; } at += d; }
      }
      show(st, "bodies", pose);
      // the head: talking from the voice, blinking now and then, looking aside when thinking, a gentle smile otherwise
      const v = voice && voice.coach === st.coach && voice.shapes && !voice.audio.paused && !voice.audio.ended ? voice : null;
      const fi = v ? Math.floor(v.audio.currentTime * 30) : -1;
      const shape = v && fi < v.shapes.length ? v.shapes[fi] : "neutral", lvl = v && fi < v.level.length ? v.level[fi] : 0;
      let head = shape;
      if (head === "neutral") {
        if (st.thinking && age > 0.6 && age < 3) head = "aside";
        if (age > st.nextBlink) { head = "blink"; if (age > st.nextBlink + 0.13) st.nextBlink = age + 2.5 + Math.random() * 3.5; }
      }
      show(st, "heads", head);
      if (!still) {
        const br = Math.sin(age * 2 * Math.PI / 3.8), sy = 1 + 0.007 * br;
        st.body.style.transform = `translateY(${(st.R.bottom * (1 - sy)).toFixed(2)}px) scaleY(${sy.toFixed(4)})`;
        const lift = (sy - 1) * (st.R.bottom - st.R.neck.y);
        const rot = Math.sin(age * 0.7) * 1.2 + lvl * 1.4 + (head === "aside" ? 2 : 0);
        st.pivot.style.transform = `translate(${(Math.sin(age * 0.9) * 0.9).toFixed(2)}px, ${(-lift + lvl * 1.5).toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`;
      }
    }
    if (live.size) raf = requestAnimationFrame(tick);
  }
  addEventListener("resize", () => live.forEach(st => st.fit()));
  return { figure, wake, heard, has: coach => ["maya", "viktor"].includes(coach) };
})();
window.KWRig = KWRig;
