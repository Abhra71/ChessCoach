// The coaches, alive (step 4, 30 Nov 2026): drawn from the owner's own pictures (ChatGPT edits of each coach's
// portrait, packed by tools/make_coach_rig.py). The body is one picture per pose, all the same body with only the
// arm changed; the head sits on top and swaps whole drawings to talk and blink, so the hair never leaves the head.
// One copy for the app (/ext/rig.js) and chess.com (the extension). The mouth follows the real voice:
//   app: each sentence's sound is read (mouth.js) and followed by the playback time (Voice in app.js calls heard());
//   chess.com: the hidden voice player sends the shapes with the sentence, followed from when it starts.
// If a coach's pictures can't load, the drawn coach (faces.js) takes its place, so the box is never empty.
// KWRig.figure(coach, situation) gives the HTML; KWRig.wake(root) brings every figure inside to life; KWRig.face(coach)
// is the small head for banners.
const KWRig = (() => {
  const inExtension = typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id;
  const BASE = inExtension ? chrome.runtime.getURL("coaches/") : "/ext/coaches/";
  const rigs = {}, live = new Set();
  const load = coach => rigs[coach] || (rigs[coach] = fetch(`${BASE}${coach}/rig.json`).then(r => r.ok ? r.json() : null).catch(() => null));
  const COACHES = ["maya", "viktor"];
  // the situation the coach box asks for -> a gesture (poses in order, seconds each)
  const GESTURE = {
    greet: [["wave-half", 0.14], ["wave-full", 0.24], ["wave-half", 0.18], ["wave-full", 0.24], ["wave-half", 0.18], ["wave-full", 0.3]],
    pleased: [["thumbs-start", 0.12], ["thumbs", 1.5]], explain: [["palm-start", 0.14], ["palm", 2.2]],
  };
  GESTURE.bye = GESTURE.greet; GESTURE.celebrate = GESTURE.encourage = GESTURE.pleased; GESTURE.point = GESTURE.warn = GESTURE.explain;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // key: what the coach is saying; a box drawn again for the same message doesn't repeat the gesture
  const lastKey = {};
  function figure(coach, situation = "calm", key) {
    if (key !== undefined) {
      if (key === lastKey[coach] && situation !== "thinking") situation = "calm";
      lastKey[coach] = key;
    }
    return `<div class="kw-rig" data-coach="${coach}" data-situation="${situation}" aria-label="${coach}"></div>`;
  }
  const face = coach => `<img class="kw-rig-face" src="${BASE}${coach}/head-neutral.webp" alt="" draggable="false">`;

  async function build(el) {
    const coach = el.dataset.coach, R = await load(coach);
    if (!el.isConnected) return;
    if (!R) {  // the pictures can't load: the drawn coach instead of an empty space
      if (window.KnightwiseFaces) el.outerHTML = KnightwiseFaces.figure(coach, el.dataset.situation || "calm");
      return;
    }
    const img = (kind, n, p) => `<img class="kw-rig-${kind}" data-n="${n}" src="${BASE}${coach}/${kind === "b" ? "body" : "head"}-${n}.webp"
      style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px" alt="" draggable="false">`;
    el.innerHTML = `<div class="kw-rig-stage" style="width:${R.stage}px;height:${R.stage}px">
      <div class="kw-rig-body">${Object.entries(R.bodies).map(([n, p]) => img("b", n, p)).join("")}</div>
      <div class="kw-rig-pivot" style="transform-origin:${R.neck.x}px ${R.neck.y}px">${Object.entries(R.heads).map(([n, p]) => img("h", n, p)).join("")}</div></div>`;
    const stage = el.firstElementChild;
    const st = {
      el, R, coach, stage, t0: performance.now() / 1000, gesture: GESTURE[el.dataset.situation] || null,
      thinking: el.dataset.situation === "thinking", body: el.querySelector(".kw-rig-body"), pivot: el.querySelector(".kw-rig-pivot"),
      bodies: Object.fromEntries([...el.querySelectorAll(".kw-rig-b")].map(i => [i.dataset.n, i])),
      heads: Object.fromEntries([...el.querySelectorAll(".kw-rig-h")].map(i => [i.dataset.n, i])),
      nextBlink: 1 + Math.random() * 3, shown: {}, w: 0,
    };
    // a picture that fails on its own: the drawn coach instead
    stage.querySelector("img").onerror = () => { live.delete(st); if (window.KnightwiseFaces) el.outerHTML = KnightwiseFaces.figure(coach, el.dataset.situation || "calm"); };
    live.add(st);
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function wake(root = document) {
    root.querySelectorAll(".kw-rig:not([data-awake])").forEach(el => { el.dataset.awake = "1"; build(el); });
  }

  // ---- the voice now: { coach, shapes, level, time() } ----
  let voice = null;
  const VOICE_OF = { af_heart: "maya", am_michael: "viktor" };
  const coachOf = v => VOICE_OF[v] || (v && v.startsWith("am_") ? "viktor" : "maya");
  // app: the sentence's audio element (followed by its own playback time)
  async function heard(audio, url, voiceName) {
    const v = { coach: coachOf(voiceName), shapes: null, level: null, time: () => (audio.paused || audio.ended ? -1 : audio.currentTime) };
    voice = v;
    try {
      const m = await KWMouth.shapes(await (await fetch(url)).arrayBuffer());
      if (voice === v) Object.assign(v, m);
    } catch (e) { /* no mouth movement for this sentence; the voice itself is untouched */ }
  }
  // chess.com: the hidden voice player sends { on, shapes, level, voice } as each sentence starts and when it stops
  if (inExtension) {
    chrome.runtime.onMessage.addListener(msg => {
      if (msg.type !== "speaking") return;
      if (!msg.on) { voice = null; return; }
      if (msg.shapes) {
        const t0 = performance.now();
        voice = { coach: coachOf(msg.voice), shapes: msg.shapes, level: msg.level, time: () => (performance.now() - t0) / 1000 };
      }
    });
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
      const w = st.el.clientWidth;
      if (w && w !== st.w) { st.w = w; st.stage.style.transform = `scale(${w / st.R.stage})`; }
      const age = t - st.t0;
      // the pose: the gesture once, played in order like hand-drawn animation, then resting
      let pose = "rest";
      if (st.gesture && !still) {
        let at = 0.35;
        for (const [p, d] of st.gesture) { if (age >= at && age < at + d) { pose = p; break; } at += d; }
      }
      show(st, "bodies", pose);
      // the head: talking from the voice, blinking now and then, looking aside when thinking, a gentle smile otherwise
      const v = voice && voice.coach === st.coach && voice.shapes ? voice : null;
      const fi = v ? Math.floor(v.time() * 30) : -1;
      const talking = v && fi >= 0 && fi < v.shapes.length;
      const shape = talking ? v.shapes[fi] : "neutral", lvl = talking ? v.level[fi] : 0;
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
  COACHES.forEach(load);
  // every coach figure that appears on the page comes alive by itself (the boxes redraw often)
  let pending = false;
  new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; wake(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  // Redraw a coach box but keep its figure when it's the same one (owner, 30 Nov: every click in the warm-up rebuilt
  // Maya, and the box looked like it reloaded). key: what the figure shows (coach, pose, message)
  function redraw(box, html, key) {
    const old = box.querySelector(".kw-char");
    box.innerHTML = html;
    const neu = box.querySelector(".kw-char");
    if (!neu) return;
    if (old && old.dataset.k === key) {
      old.title = neu.title; old.className = neu.className; neu.replaceWith(old);
      const b = box.querySelector(".kw-box"); if (b) b.classList.add("kw-same");  // no fade-in again: it's the same message
    }
    else neu.dataset.k = key;
  }
  return { figure, face, wake, heard, redraw, has: coach => COACHES.includes(coach) };
})();
window.KWRig = KWRig;
