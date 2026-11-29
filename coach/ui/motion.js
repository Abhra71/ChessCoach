// Step 4, the feel (29 Nov 2026): the Knight Club's banner with its animated logo, movement across the app, and coaches
// that come alive. Lively, never chaotic: every movement under a second, never in the way of a click, and none at all
// for players who ask their computer for less motion. Tools: the Web Animations API (built in), PixiJS 8.6.6 (MIT,
// sparkles, loaded only when a banner needs it). Plain script after club.js: it replaces clubCard with the banner.

const KW_CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
(() => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/ui/motion.css"; document.head.appendChild(l); })();

// ---------- the Knight Club banner: the logo lands letter by letter, a shimmer, sparkles, then the moment ----------
let logoSvg = null;
const loadLogo = () => logoSvg ? Promise.resolve(logoSvg)
  : fetch("/ui/club-logo.svg").then(r => r.text()).then(t => (logoSvg = t.replace(/<title>[^<]*<\/title>/, "")));
let pixiReady = null;
function loadPixi() {
  if (window.PIXI) return Promise.resolve(window.PIXI);
  return pixiReady = pixiReady || new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = "/ui/vendor/pixi/pixi.min.js";
    s.onload = () => ok(window.PIXI); s.onerror = no; document.head.appendChild(s);
  });
}

// the letters arrive: K and B drop in heavy, NIGHT and CLU rise onto the arch one by one
function landLetters(svgEl) {
  const letters = [...svgEl.querySelectorAll(".kc-letter")];
  if (KW_CALM) return Promise.resolve();
  const big = l => l.classList.contains("kc-K") || l.classList.contains("kc-B");
  const runs = letters.map((l, i) => {
    l.style.transformBox = "fill-box"; l.style.transformOrigin = "50% 100%";
    const k = big(l);
    return l.animate(k
      ? [{ transform: "translateY(-70%) scale(1.25)", opacity: 0 }, { transform: "translateY(6%) scale(.96)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }]
      : [{ transform: "translateY(45%) scale(.7)", opacity: 0 }, { transform: "translateY(-6%) scale(1.04)", opacity: 1, offset: .75 }, { transform: "none", opacity: 1 }],
      { duration: k ? 520 : 420, delay: k ? (l.classList.contains("kc-B") ? 140 : 0) : 260 + i * 55, easing: "cubic-bezier(.2,.9,.3,1.2)", fill: "both" }).finished;
  });
  return Promise.all(runs);
}

// sparkles in the logo's colours, from the middle of the logo, once (PixiJS); a quiet fallback without it
async function sparkle(host, x, y) {
  if (KW_CALM) return;
  let PIXI;
  try { PIXI = await loadPixi(); } catch (e) { return; }
  const box = host.getBoundingClientRect();
  const app = new PIXI.Application();
  try { await app.init({ width: box.width, height: box.height + 80, backgroundAlpha: 0, antialias: true, resolution: devicePixelRatio || 1, autoDensity: true }); }
  catch (e) { return; }
  const cv = app.canvas; cv.className = "kcb-sparks"; host.appendChild(cv);
  const COLOURS = [0xa14bff, 0xff6a3d, 0xffb63b, 0x7fd24a, 0x2fc4b2, 0xe8406a, 0xfff2c2];
  const parts = [];
  for (let i = 0; i < 70; i++) {
    const g = new PIXI.Graphics();
    const r = 1.4 + Math.random() * 2.6;
    if (i % 3) g.circle(0, 0, r).fill(COLOURS[i % COLOURS.length]);
    else g.star(0, 0, 4, r * 2, r * .7).fill(COLOURS[i % COLOURS.length]);
    const a = Math.random() * Math.PI * 2, v = 2.2 + Math.random() * 4.5;
    g.x = x + (Math.random() - .5) * 120; g.y = y;
    parts.push({ g, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.2, life: 1, spin: (Math.random() - .5) * .3 });
    app.stage.addChild(g);
  }
  const tick = t => {
    let alive = 0;
    for (const p of parts) {
      if (p.life <= 0) continue;
      p.vy += 0.09 * t.deltaTime; p.vx *= 0.985;
      p.g.x += p.vx * t.deltaTime; p.g.y += p.vy * t.deltaTime; p.g.rotation += p.spin;
      p.life -= 0.012 * t.deltaTime; p.g.alpha = Math.max(0, p.life);
      if (p.life > 0) alive++;
    }
    if (!alive) { app.ticker.remove(tick); app.destroy(true); }
  };
  app.ticker.add(tick);
}

const CLUB_TITLE2 = { memory: c => `From ${COACHES[c].name}'s past`, story: () => "The Knight Club", history: () => "On this day",
  rank: () => "A new rank", word: () => "A chess word", echo: () => "From the masters" };
// the banner (replaces club.js's card; same call): returns the element
function clubCard({ kind, coach, lines, actions = [], onClose }) {
  document.querySelectorAll(".club-card, .kcb").forEach(o => o.remove());
  const who = COACHES[coach] ? coach : "maya";
  const title = (CLUB_TITLE2[kind] || CLUB_TITLE2.story)(who);
  const el = document.createElement("div");
  el.className = "kcb"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", title);
  // the same layout on every club banner (owner, 29 Nov): the logo small at the left, right above the text; the moment
  // on the left and the coach with their flag at the far right of one line; sparkles only on the big moments
  const big = ["rank", "story"].includes(kind);
  el.innerHTML = `<div class="kcb-logo" aria-hidden="true"></div>
    <div class="kcb-body">
      <div class="kcb-row"><span class="kcb-kind">${esc(title)}</span>
        <span class="kcb-who">${KnightwiseFaces.svg(who, "pleased")}<b>${esc(COACHES[who].name)}</b>${KnightwiseFaces.flag ? KnightwiseFaces.flag(who) : ""}</span></div>
      ${lines.map(l => `<p>${esc(l)}</p>`).join("")}
      ${actions.length ? `<div class="kcb-acts">${actions.map((a, i) => `<button class="btn ${i ? "" : "kcb-btn"}" data-i="${i}">${esc(a.label)}${a.url ? " ↗" : ""}</button>`).join("")}</div>` : ""}
    </div>
    <button class="kcb-x" aria-label="Close" title="Close">✕<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21"/></svg></button>`;
  const words = lines.join(" ").split(/\s+/).length, STAY = Math.min(40, 10 + words * 0.45);  // time to read it, then it goes
  el.style.setProperty("--stay", STAY + "s");
  document.body.appendChild(el);
  let gone = false, timer = null;
  const close = () => { if (gone) return; gone = true; clearTimeout(timer); el.classList.add("out"); setTimeout(() => el.remove(), 380); if (onClose) onClose(); };
  const later = ms => { clearTimeout(timer); timer = setTimeout(() => (el.matches(":hover") || document.querySelector(".term-pop")) ? later(3000) : close(), ms); };
  el.querySelector(".kcb-x").onclick = close;
  el.querySelectorAll(".kcb-acts [data-i]").forEach(b => b.onclick = () => {
    const a = actions[Number(b.dataset.i)]; close();
    if (a.app) go(a.app); else if (a.url) window.open(a.url, "_blank", "noopener");
  });
  window.addEventListener("hashchange", close, { once: true });
  requestAnimationFrame(() => el.classList.add("in"));
  loadLogo().then(svg => {
    const holder = el.querySelector(".kcb-logo"); holder.innerHTML = svg;
    const s = holder.querySelector("svg");
    return landLetters(s).then(() => {
      el.classList.add("shine");
      const hb = holder.getBoundingClientRect(), eb = el.getBoundingClientRect();
      if (big) sparkle(el, hb.left - eb.left + hb.width / 2, hb.top - eb.top + hb.height * .55);
    });
  }).catch(() => {}).finally(() => { el.classList.add("done"); later(STAY * 1000); });
  return el;
}

// ---------- movement across the app: pages arrive, numbers count, buttons answer ----------
const ARRIVE = "#page .box, #page .pcard, #page .tcard, #page .lskill, #page .lstepbox, #page .word, #page .meet-card, #page .gcard";
function arrive() {
  if (KW_CALM) return;
  const els = [...document.querySelectorAll(ARRIVE)].filter(e => !e.dataset.arrived).slice(0, 16);
  els.forEach((e, i) => {
    e.dataset.arrived = "1";
    e.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
      { duration: 320, delay: i * 35, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" });
  });
}
// a number counts up to itself the first time a page shows it (only plain numbers: 11, 72%, 0.15)
function countUp() {
  if (KW_CALM) return;
  document.querySelectorAll("#page .num, #page .lnum b, #page .kpi b, #page .tile b").forEach(e => {
    if (e.dataset.counted || e.children.length) return;
    const m = /^(\d+(?:\.\d+)?)(%?)$/.exec(e.textContent.trim());
    if (!m) return;
    e.dataset.counted = "1";
    const end = parseFloat(m[1]), dec = (m[1].split(".")[1] || "").length, t0 = performance.now(), D = 650;
    if (!end) return;
    const step = now => {
      const k = Math.min(1, (now - t0) / D), v = end * (1 - Math.pow(1 - k, 3));
      e.textContent = v.toFixed(dec) + m[2];
      if (k < 1) requestAnimationFrame(step); else e.textContent = m[1] + m[2];
    };
    requestAnimationFrame(step);
  });
}
let moveTimer = null;
new MutationObserver(() => { clearTimeout(moveTimer); moveTimer = setTimeout(() => { arrive(); countUp(); }, 30); })
  .observe(document.documentElement, { childList: true, subtree: true });

// ---------- the coaches come alive: they breathe, glance around, and their mouth follows the real voice ----------
// The voice plays as short audio clips (Voice.speak in app.js); each one is measured as it plays and the loudness
// opens the mouth, instead of the old fixed flapping.
let voiceCtx = null;
const voiceLevel = { now: 0 };
function listen(audio) {
  try {
    voiceCtx = voiceCtx || new (window.AudioContext || window.webkitAudioContext)();
    // a paused audio engine (before the first click) would silence a clip routed through it: skip this one, wake it
    if (voiceCtx.state !== "running") { voiceCtx.resume().catch(() => {}); return; }
    const src = voiceCtx.createMediaElementSource(audio), an = voiceCtx.createAnalyser();
    an.fftSize = 512; src.connect(an); an.connect(voiceCtx.destination);
    const buf = new Uint8Array(an.fftSize);
    const loop = () => {
      if (audio.paused || audio.ended) { voiceLevel.now = 0; paintMouth(); return; }
      an.getByteTimeDomainData(buf);
      let sum = 0; for (const b of buf) { const x = (b - 128) / 128; sum += x * x; }
      const rms = Math.sqrt(sum / buf.length);
      voiceLevel.now = voiceLevel.now * .45 + Math.min(1, rms * 5.5) * .55;  // smooth, so it moves like a mouth
      paintMouth(); requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  } catch (e) { /* the old flapping stays */ }
}
function paintMouth() {
  document.querySelectorAll(".kw-coach").forEach(c => {
    c.style.setProperty("--talk", voiceLevel.now.toFixed(3));
    c.classList.toggle("live-voice", voiceLevel.now > 0.02);
  });
}
const origPlay = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () {
  if (this instanceof HTMLAudioElement && String(this.src).startsWith("blob:") && !this.dataset.kwHeard) {
    this.dataset.kwHeard = "1";
    listen(this);
  }
  return origPlay.apply(this, arguments);
};
// now and then a coach glances to one side and back, like someone waiting beside you
function glance() {
  if (!KW_CALM) document.querySelectorAll(".kw-coach .kw-face").forEach(f => {
    const side = Math.random() < .5 ? "glance-l" : "glance-r";
    f.classList.add(side); setTimeout(() => f.classList.remove(side), 1100);
  });
  setTimeout(glance, 5000 + Math.random() * 6000);
}
setTimeout(glance, 4000);
