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

// ---------- the logo's VFX (step 4, 29 Nov): PixiJS 8.6.6 + pixi-filters 6.0.5 + anime.js 4.0.2, all MIT ----------
// Every letter of the wordmark becomes its own sprite in a WebGL canvas. K and B slam down (squash and stretch) and each
// landing sends a shockwave through the logo; NIGHT and CLU rise on an elastic stagger; then a glow pulses, light rays
// flash and a light sweep runs across the letters; sparkles on the big moments. No WebGL: the simple SVG version.
function loadScript(src, ready) {
  if (ready()) return Promise.resolve();
  return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
}
const loadVfx = () => loadPixi()
  .then(() => loadScript("/ui/vendor/pixi/pixi-filters.js", () => window.PIXI && PIXI.filters && PIXI.filters.GlowFilter))
  .then(() => loadScript("/ui/vendor/anime/anime.umd.min.js", () => window.anime && anime.createTimeline));

// one letter alone, as its own SVG (same frame and colours as the whole logo, so every sprite lines up)
function letterSvgs(svgText) {
  const doc = new DOMParser().parseFromString(svgText, "image/svg+xml"), root = doc.documentElement;
  const letters = [...root.querySelectorAll(".kc-letter")];
  return letters.map(g => {
    const one = root.cloneNode(true);
    one.querySelectorAll(".kc-letter").forEach(x => { if (x.getAttribute("class") !== g.getAttribute("class")) x.remove(); });
    return { cls: g.getAttribute("class"), svg: new XMLSerializer().serializeToString(one) };
  });
}
const imageOf = svg => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no;
  im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); });

async function vfxLogo(holder, svgText, big) {
  if (KW_CALM) throw new Error("calm");
  await loadVfx();
  const { createTimeline, animate } = window.anime, F = PIXI.filters;
  const W = holder.clientWidth, PAD = 64;  // room around the logo for the light and the sparkles
  // the logo's own frame, from its viewBox
  const vb = (/viewBox="([^"]+)"/.exec(svgText) || [])[1].split(/\s+/).map(Number);
  const H = Math.round(W * vb[3] / vb[2]);
  holder.style.height = H + "px";
  const app = new PIXI.Application();
  await app.init({ width: W + PAD * 2, height: H + PAD * 2, backgroundAlpha: 0, antialias: true,
    resolution: Math.min(2, devicePixelRatio || 1), autoDensity: true, preference: "webgl" });
  const cv = app.canvas; cv.className = "kcb-vfx"; cv.style.left = -PAD + "px"; cv.style.top = -PAD + "px"; holder.appendChild(cv);
  const scale = W / vb[2], RES = 2;  // letters drawn at twice the size, so they stay sharp

  // the letters, each a sprite; where each one sits comes from its own outline
  const measure = document.createElement("div"); measure.style.cssText = "position:absolute;left:-9999px;top:0;width:" + vb[2] + "px";
  measure.innerHTML = svgText; document.body.appendChild(measure);
  const boxes = [...measure.querySelectorAll(".kc-letter")].map(g => g.getBBox()); measure.remove();
  const logo = new PIXI.Container(); logo.x = PAD; logo.y = PAD; app.stage.addChild(logo);
  const parts = letterSvgs(svgText);
  const sprites = [];
  const imgs = await Promise.all(parts.map(pt => imageOf(pt.svg.replace(/<svg /, `<svg width="${W * RES}" height="${H * RES}" `))));
  for (let i = 0; i < parts.length; i++) {
    const big1 = /kc-[KB]\b/.test(parts[i].cls);
    const img = imgs[i];
    const sp = new PIXI.Sprite(PIXI.Texture.from(img));
    sp.scale.set(1 / RES);
    const bb = boxes[i];  // the letter's own box, in the logo's units
    const footX = (bb.x - vb[0] + bb.width / 2) * scale, footY = (bb.y - vb[1] + bb.height) * scale;
    // pivot at the letter's foot, so it squashes on the ground; the pivot is in the texture's (scaled) units
    sp.pivot.set(footX * RES, footY * RES); sp.x = footX; sp.y = footY;
    sp.alpha = 0; logo.addChild(sp);
    sprites.push({ sp, big: big1, x: footX, y: footY, h: bb.height * scale });
  }

  // effects: a shockwave on the whole logo, a glow, light rays behind it
  const shock = new F.ShockwaveFilter({ center: { x: 0, y: 0 }, speed: 520, amplitude: 22, wavelength: 90, brightness: 1.15, radius: -1, time: 9 });
  const glow = new F.GlowFilter({ distance: 14, outerStrength: 0, innerStrength: 0, color: 0xffd98a, quality: 0.3 });
  logo.filters = [glow, shock];
  // a burst of light behind the logo: a soft warm glow drawn once, then grown and faded
  const glowCv = document.createElement("canvas"); glowCv.width = glowCv.height = 256;
  const gx = glowCv.getContext("2d"), grad = gx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "rgba(255,226,150,.95)"); grad.addColorStop(.35, "rgba(255,160,90,.45)"); grad.addColorStop(1, "rgba(160,80,255,0)");
  gx.fillStyle = grad; gx.fillRect(0, 0, 256, 256);
  const burst = new PIXI.Sprite(PIXI.Texture.from(glowCv)); burst.anchor.set(.5);  // normal blending: "add" on a see-through canvas shows nothing
  burst.x = PAD + W / 2; burst.y = PAD + H * .55; burst.alpha = 0; burst.scale.set(.2);
  app.stage.addChildAt(burst, 0);
  app.ticker.add(t => { shock.time += 0.016 * t.deltaTime; });
  const wave = (x, y) => { shock.center = { x: x + PAD, y: y + PAD }; shock.time = 0; };

  // a light sweep across the letters only (the letters themselves are its mask)
  const sweep = new PIXI.Graphics();
  for (let i = 0; i < 18; i++) sweep.rect(i * 4, 0, 4, H * 1.6).fill({ color: 0xffffff, alpha: Math.sin(i / 17 * Math.PI) * 0.75 });
  sweep.skew.x = -0.45; sweep.blendMode = "add"; sweep.y = -H * .3; sweep.x = -120;
  const maskBox = new PIXI.Container(); sprites.forEach(s => { const m = new PIXI.Sprite(s.sp.texture); m.scale.copyFrom(s.sp.scale); m.pivot.copyFrom(s.sp.pivot); m.x = s.x; m.y = s.y; maskBox.addChild(m); });
  logo.addChild(maskBox); logo.addChild(sweep); sweep.mask = maskBox;

  // the timeline
  const tl = createTimeline({ autoplay: true });
  const smalls = sprites.filter(s => !s.big), bigs = sprites.filter(s => s.big);
  bigs.forEach((s, i) => {
    s.sp.y = s.y - H * 1.1; s.sp.scale.set(1 / RES * .9, 1 / RES * 1.25);
    const at = i * 140;
    tl.add(s.sp, { alpha: [0, 1], y: [s.y - H * 1.1, s.y], duration: 360, ease: "in(3)", onComplete: () => wave(s.x, s.y) }, at)
      .add(s.sp.scale, { x: [1 / RES * .9, 1 / RES * 1.18], y: [1 / RES * 1.25, 1 / RES * .78], duration: 90, ease: "out(2)" }, at + 300)
      .add(s.sp.scale, { x: 1 / RES, y: 1 / RES, duration: 520, ease: "outElastic(1, .45)" }, at + 390);
  });
  smalls.forEach((s, i) => {
    s.sp.y = s.y + s.h * .5; s.sp.scale.set(1 / RES * .6);
    tl.add(s.sp, { alpha: [0, 1], y: [s.y + s.h * .5, s.y], duration: 520, ease: "outElastic(1, .55)" }, 380 + i * 55)
      .add(s.sp.scale, { x: [1 / RES * .6, 1 / RES], y: [1 / RES * .6, 1 / RES], duration: 520, ease: "outElastic(1, .55)" }, 380 + i * 55);
  });
  // the finale starts as the last letter settles (the timeline's own length, from the delays above)
  const lastSmall = 380 + Math.max(0, smalls.length - 1) * 55 + 380, lastBig = (bigs.length - 1) * 140 + 700;
  await new Promise(r => setTimeout(r, Math.max(lastSmall, lastBig)));
  // the finish: glow pulse, rays, the sweep
  animate(glow, { outerStrength: [0, 2.6, 0.8], duration: 1100, ease: "inOut(2)" });
  animate(burst, { alpha: [0, big ? 0.9 : 0.55, 0], duration: 1300, ease: "inOut(2)" });
  animate(burst.scale, { x: [.2, (W / 256) * 1.4], y: [.2, (H / 256) * 2.2], duration: 1300, ease: "out(3)" });
  animate(sweep, { x: [-120, W + 120], duration: 900, ease: "inOut(2)" });
  if (big) burstSparks(app, PAD + W / 2, PAD + H * .55, W);  // in the same canvas: a second WebGL canvas can fail
  holder.classList.add("vfx-on");
  return { app, center: { x: PAD + W / 2, y: PAD + H * .55 } };
}

// sparkles in the logo's colours, flying out from the middle and falling (the big moments only)
function burstSparks(app, x, y, W) {
  const COLOURS = [0xa14bff, 0xff6a3d, 0xffb63b, 0x7fd24a, 0x2fc4b2, 0xe8406a, 0xfff2c2];
  const parts = [];
  for (let i = 0; i < 60; i++) {
    const g = new PIXI.Graphics(), r = 1.2 + Math.random() * 2.2;
    if (i % 3) g.circle(0, 0, r).fill(COLOURS[i % COLOURS.length]); else g.star(0, 0, 4, r * 2.2, r * .7).fill(COLOURS[i % COLOURS.length]);
    const a = Math.random() * Math.PI * 2, v = 1.4 + Math.random() * 3.2;
    g.x = x + (Math.random() - .5) * W * .6; g.y = y;
    parts.push({ g, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.6, life: 1, spin: (Math.random() - .5) * .3 });
    app.stage.addChild(g);
  }
  const tick = t => {
    let alive = 0;
    for (const p of parts) {
      if (p.life <= 0) continue;
      p.vy += 0.07 * t.deltaTime; p.vx *= 0.985; p.g.x += p.vx * t.deltaTime; p.g.y += p.vy * t.deltaTime;
      p.g.rotation += p.spin; p.life -= 0.011 * t.deltaTime; p.g.alpha = Math.max(0, p.life);
      if (p.life > 0) alive++;
    }
    if (!alive) { app.ticker.remove(tick); parts.forEach(p => p.g.destroy()); }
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
  // the label sits right under the logo, centred to the logo's width; the coach at the far right of that line; no
  // buttons: it's something to read, not something to click (owner, 29 Nov)
  el.innerHTML = `<div class="kcb-head"><div class="kcb-mark"><div class="kcb-logo" aria-hidden="true"></div>
        <div class="kcb-kind">${esc(title)}</div></div>
      <span class="kcb-who">${KnightwiseFaces.svg(who, "pleased")}<b>${esc(COACHES[who].name)}</b>${KnightwiseFaces.flag ? KnightwiseFaces.flag(who) : ""}</span></div>
    <div class="kcb-body">${lines.map(l => `<p>${esc(l)}</p>`).join("")}</div>
    <button class="kcb-x" aria-label="Close" title="Close">✕<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21"/></svg></button>`;
  const words = lines.join(" ").split(/\s+/).length, STAY = Math.min(40, 10 + words * 0.45);  // time to read it, then it goes
  el.style.setProperty("--stay", STAY + "s");
  document.body.appendChild(el);
  let gone = false, timer = null;
  const close = () => { if (gone) return; gone = true; clearTimeout(timer); el.classList.add("out"); setTimeout(() => el.remove(), 380); if (onClose) onClose(); };
  const later = ms => { clearTimeout(timer); timer = setTimeout(() => (el.matches(":hover") || document.querySelector(".term-pop")) ? later(3000) : close(), ms); };
  el.querySelector(".kcb-x").onclick = close;
  window.addEventListener("hashchange", close, { once: true });
  requestAnimationFrame(() => el.classList.add("in"));
  loadLogo().then(svg => {
    const holder = el.querySelector(".kcb-logo");
    const sparks = () => {
      const hb = holder.getBoundingClientRect(), eb = el.getBoundingClientRect();
      if (big) sparkle(el, hb.left - eb.left + hb.width / 2, hb.top - eb.top + hb.height * .55);
    };
    // the VFX logo (WebGL); without it, the simple SVG version
    return vfxLogo(holder, svg, big).catch(() => {
      holder.querySelectorAll("canvas").forEach(c => c.remove()); holder.style.height = "";
      holder.innerHTML = svg;
      return landLetters(holder.querySelector("svg")).then(() => { el.classList.add("shine"); sparks(); });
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
