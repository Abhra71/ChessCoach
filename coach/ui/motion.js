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

  // effects: a shockwave on the whole logo and a bloom (light spilling from its bright colours), set to nothing at first
  const shock = new F.ShockwaveFilter({ center: { x: 0, y: 0 }, speed: 520, amplitude: 18, wavelength: 90, brightness: 1.1, radius: -1, time: 9 });
  const bloom = new F.AdvancedBloomFilter({ threshold: 0.42, bloomScale: 0, brightness: 1, blur: 5, quality: 5 });
  logo.filters = [shock];
  app.stage.filters = [bloom]; app.stage.filterArea = app.screen;  // the bloom on the whole scene: no edge to cut it
  app.ticker.add(t => { shock.time += 0.016 * t.deltaTime; });
  const wave = (x, y) => { shock.center = { x: x + PAD, y: y + PAD }; shock.time = 0; };
  // behind the logo: a soft warm light and slowly turning rays, both hidden until the finale
  const soft = (size, stops) => { const c = document.createElement("canvas"); c.width = c.height = size;
    const g = c.getContext("2d"), r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(([o, col]) => r.addColorStop(o, col)); g.fillStyle = r; g.fillRect(0, 0, size, size); return PIXI.Texture.from(c); };
  const cx = PAD + W / 2, cy = PAD + H * .55;
  const burst = new PIXI.Sprite(soft(256, [[0, "rgba(255,232,170,.85)"], [.4, "rgba(255,170,110,.32)"], [1, "rgba(150,90,255,0)"]]));
  burst.anchor.set(.5); burst.x = cx; burst.y = cy; burst.alpha = 0; burst.scale.set(.2);
  const rays = new PIXI.Container(); rays.x = cx; rays.y = cy; rays.alpha = 0;
  const RAYS = 14, LEN = W * .62;
  for (let i = 0; i < RAYS; i++) {
    const a = i / RAYS * Math.PI * 2, w = 0.07 + (i % 3) * 0.025;
    const r = new PIXI.Graphics().poly([0, 0, Math.cos(a - w) * LEN, Math.sin(a - w) * LEN, Math.cos(a + w) * LEN, Math.sin(a + w) * LEN])
      .fill({ color: i % 2 ? 0xffe3a8 : 0xd9b8ff, alpha: 0.16 });
    rays.addChild(r);
  }
  const rayFade = new PIXI.Sprite(soft(256, [[0, "rgba(0,0,0,1)"], [.55, "rgba(0,0,0,.6)"], [1, "rgba(0,0,0,0)"]]));  // rays fade outwards
  rayFade.anchor.set(.5); rayFade.width = rayFade.height = LEN * 2; rays.addChild(rayFade); rays.mask = rayFade;
  app.stage.addChildAt(burst, 0); app.stage.addChildAt(rays, 0);
  app.ticker.add(t => { rays.rotation += 0.0025 * t.deltaTime; });

  // the shine: a white copy of each letter flashes in turn, left to right, so the light only ever touches the letters
  const shines = sprites.map(s => { const c = new PIXI.Sprite(s.sp.texture); c.scale.set(1 / RES); c.pivot.copyFrom(s.sp.pivot);
    c.x = s.x; c.y = s.y; c.tint = 0xffffff; c.alpha = 0; c.filters = [new F.ColorOverlayFilter({ color: 0xffffff, alpha: 1 })];
    logo.addChild(c); return { c, x: s.x }; }).sort((a, b) => a.x - b.x);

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
  // the finale: the bloom swells and settles, light and rays open behind, a shine runs through the letters
  animate(bloom, { bloomScale: [0, 1.5, 0.35], duration: 1400, ease: "inOut(2)" });
  animate(burst, { alpha: [0, big ? 0.75 : 0.45, 0], duration: 1500, ease: "inOut(2)" });
  animate(burst.scale, { x: [.3, (W / 256) * 1.2], y: [.3, (H / 256) * 1.9], duration: 1500, ease: "out(3)" });
  animate(rays, { alpha: [0, big ? 0.9 : 0.5, 0], duration: 2200, ease: "inOut(2)" });
  shines.forEach((sh, i) => animate(sh.c, { alpha: [0, 0.55, 0], duration: 420, delay: i * 45, ease: "inOut(2)" }));
  if (big) burstSparks(app, PAD + W / 2, PAD + H * .55, W);  // in the same canvas: a second WebGL canvas can fail
  holder.classList.add("vfx-on");
  return { app, center: { x: PAD + W / 2, y: PAD + H * .55 } };
}

// sparkles in the logo's colours, flying out from the middle and falling (the big moments only)
function burstSparks(app, x, y, W) {
  const COLOURS = [0xa14bff, 0xff6a3d, 0xffb63b, 0x7fd24a, 0x2fc4b2, 0xe8406a, 0xfff2c2];
  const parts = [];
  for (let i = 0; i < 34; i++) {  // fewer, smaller, twinkling: a sprinkle, not a spray
    const g = new PIXI.Graphics(), r = 0.9 + Math.random() * 1.6;
    if (i % 2) g.circle(0, 0, r).fill(COLOURS[i % COLOURS.length]); else g.star(0, 0, 4, r * 2.4, r * .6).fill(COLOURS[i % COLOURS.length]);
    const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 0.9 + Math.random() * 2.2;  // mostly upwards, then they drift down
    g.x = x + (Math.random() - .5) * W * .8; g.y = y + (Math.random() - .5) * 20;
    parts.push({ g, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, spin: (Math.random() - .5) * .2, tw: Math.random() * 6 });
    app.stage.addChild(g);
  }
  const tick = t => {
    let alive = 0;
    for (const p of parts) {
      if (p.life <= 0) continue;
      p.vy += 0.035 * t.deltaTime; p.vx *= 0.98; p.g.x += p.vx * t.deltaTime; p.g.y += p.vy * t.deltaTime;
      p.tw += 0.25 * t.deltaTime; p.g.scale.set(0.7 + Math.abs(Math.sin(p.tw)) * 0.6);
      p.g.rotation += p.spin; p.life -= 0.0085 * t.deltaTime; p.g.alpha = Math.max(0, p.life);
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
      <span class="kcb-who">${window.KWRig && KWRig.has(who) ? KWRig.face(who) : KnightwiseFaces.svg(who, "pleased")}<b>${esc(COACHES[who].name)}</b>${KnightwiseFaces.flag ? KnightwiseFaces.flag(who) : ""}</span></div>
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
// The coach's body language, worked out every frame (so it survives the coach box redrawing): a breath you can see
// (shoulders up and down), a slow natural sway of the head, a glance to one side now and then (eyes first, then the
// head follows a little; tweened with anime.js), and while they talk, a nod and lifted brows that follow the voice.
const body = { gx: 0, turn: 0, t0: performance.now() };
function glance() {
  if (!KW_CALM && window.anime && document.querySelector(".kw-coach .kw-pose")) {
    const side = Math.random() < .5 ? -1 : 1;
    anime.animate(body, { gx: side * 2.6, turn: side * 3.5, duration: 380, ease: "out(3)",
      onComplete: () => setTimeout(() => anime.animate(body, { gx: 0, turn: 0, duration: 520, ease: "inOut(2)" }), 900 + Math.random() * 700) });
  }
  setTimeout(glance, 3500 + Math.random() * 5000);
}
function bodyLanguage(now) {
  const t = (now - body.t0) / 1000, talk = voiceLevel.now;
  document.querySelectorAll(".kw-coach .kw-char > svg").forEach(svg => {
    const breath = (Math.sin(t * 2 * Math.PI / 3.8) + 1) / 2;  // a breath every 3.8 s
    svg.style.transformOrigin = "50% 100%";
    svg.style.transform = `translateY(${(-2.2 * breath).toFixed(2)}px) scale(${(1 + .006 * breath).toFixed(4)}, ${(1 + .03 * breath).toFixed(4)})`;
    const head = svg.querySelector(".kw-pose");
    if (head) {
      const sway = Math.sin(t * .9) * 1.6 + Math.sin(t * .37 + 1) * 1.1;  // never quite the same twice
      const nod = talk * (4 + Math.sin(t * 11) * 3);  // talking: small nods with the loudness
      head.style.transformBox = "fill-box"; head.style.transformOrigin = "50% 92%";
      head.style.transform = `rotate(${(sway + body.turn).toFixed(2)}deg) translateY(${(nod * .35).toFixed(2)}px) rotate(${(nod * .4).toFixed(2)}deg)`;
    }
    svg.querySelectorAll(".kw-eyes circle").forEach(c => { c.style.transform = `translateX(${body.gx.toFixed(2)}px)`; });
    const brows = svg.querySelector(".kw-brows");
    if (brows) brows.style.transform = `translateY(${(-talk * 2.4).toFixed(2)}px)`;
  });
  requestAnimationFrame(bodyLanguage);
}
if (!KW_CALM) {
  loadScript("/ui/vendor/anime/anime.umd.min.js", () => window.anime && anime.animate).catch(() => {});
  requestAnimationFrame(bodyLanguage);
  setTimeout(glance, 2500);
}
