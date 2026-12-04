/**
 * Apex Innovate homepage motion layer (progressive enhancement).
 *
 * The homepage HTML is complete and readable without this script. When it runs, it adds:
 *  0. The </ai> brand mark as a slowly turning point cloud (plain canvas), sampled from the real
 *     Oxanium glyphs. Falls back to the same mark set in CSS text when canvas or the font is missing.
 *  1. A light pass over the original copper hero artwork, drawn in a single WebGL shader. Only runs
 *     when the hero still carries the artwork <img>; the dark hero does not.
 *  2. A headline and hero reveal on an authored easing curve.
 *  3. Scroll-timed reveals for section headings, capabilities, approach and project banners.
 *  4. Lenis smooth scrolling, driven by the GSAP ticker so scroll and animation share one clock.
 *
 * Reduced-motion users get none of it: the static page is the complete experience.
 * Built to public/apex-motion.js by `npm run build:motion`.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import Lenis from "lenis";

const root = document.documentElement;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const APEX_GLIDE_KEY = "apex:glide"; // set by apex-smooth.js when a secondary page links to a homepage section

/**
 * Hash handed over from another page, read once. The URL is NOT rewritten here: changing it to
 * "/#section" before load finishes makes the browser jump to the fragment on its own, which is
 * exactly the jump cut this avoids. Callers set the hash once the glide has ended.
 */
function takeGlideTarget(): { el: HTMLElement; hash: string } | null {
  try {
    const hash = sessionStorage.getItem(APEX_GLIDE_KEY);
    if (!hash) return null;
    sessionStorage.removeItem(APEX_GLIDE_KEY);
    const el = document.querySelector<HTMLElement>(hash);
    if (!el) return null;
    // Start from the top whatever the browser restored, so the glide is the only movement.
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    return { el, hash };
  } catch {
    return null;
  }
}

function release() {
  root.classList.remove("motion-pending");
}

// Invoked at the end of the file, after the shader sources and helpers are initialised.
function boot() {
  if (!document.querySelector(".hero")) return release();
  // The dot mark runs for everyone; reduced-motion visitors get one still frame.
  createDotMark();
  if (reduced) {
    // Honour the preference: go straight to the section, no glide.
    const arrived = takeGlideTarget();
    if (arrived) {
      arrived.el.scrollIntoView();
      history.replaceState(null, "", "/" + arrived.hash);
    }
    return release();
  }
  try {
    start();
  } catch (error) {
    release();
    console.error("[apex-motion]", error);
  }
}

function start() {
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
  // Long, decisive deceleration for reveals; a balanced in-out for masks and wipes.
  CustomEase.create("apexOut", "0.19,1,0.22,1");
  CustomEase.create("apexInOut", "0.76,0,0.24,1");

  root.classList.add("motion");

  // Sections stop just below the sticky header.
  // Lenis already subtracts the page's scroll-padding-top, so only the difference is added here.
  const headerOffset = () => {
    const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    return pad - ((document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 88) + 16);
  };
  const lenis = new Lenis({
    lerp: 0.095,
    anchors: { offset: headerOffset() },
    prevent: (node: HTMLElement) => !!node.closest?.("#apex-desk"),
  });
  lenis.on("scroll", ScrollTrigger.update);
  // The logo (href="/") on the homepage glides back to the top instead of reloading the page.
  document.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element | null)?.closest?.("a");
    if (!link || link.getAttribute("href") !== "/") return;
    event.preventDefault();
    history.replaceState(null, "", "/");
    lenis.scrollTo(0, { duration: 1.2 });
  });
  // Arrived from Contact, Privacy or Terms: the hero is shown settled (no intro replay) and the page
  // glides straight to the chosen section once the crossfade has finished.
  const glideTo = takeGlideTarget();
  if (glideTo) {
    gsap.delayedCall(0.45, () =>
      lenis.scrollTo(glideTo.el, {
        offset: headerOffset(),
        duration: 1.5,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
        onComplete: () => {
          // Settle exactly under the header if late layout moved the section during the glide.
          const off = glideTo.el.getBoundingClientRect().top - ((document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 88) + 16);
          if (Math.abs(off) > 4) lenis.scrollTo(glideTo.el, { offset: headerOffset(), duration: 0.45 });
          history.replaceState(null, "", "/" + glideTo.hash);
          root.classList.remove("arriving");
        },
      }),
    );
  } else {
    root.classList.remove("arriving");
  }
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  const hero = createHeroLight();
  // Arriving visitors pass through every section on the glide: show content as-is rather than
  // flying past half-hidden reveals.
  if (!glideTo) {
    introTimeline(hero);
    scrollReveals();
  } else {
    release();
  }
  if (hero) heroScroll(hero);

  // Fonts change line breaks; re-measure once they settle.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  // Late images and layout shifts move trigger points; re-measure once everything has loaded.
  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
}

/* ------------------------------------------------------------------ */
/* Hero intro                                                          */
/* ------------------------------------------------------------------ */

function introTimeline(hero: HeroLight | null) {
  const eyebrow = document.querySelector<HTMLElement>(".hero .eyebrow");
  const title = document.querySelector<HTMLElement>(".hero h1");
  const subtitle = document.querySelector<HTMLElement>(".hero-subtitle");
  const bottom = document.querySelector<HTMLElement>(".hero-bottom");
  if (!title) return release();

  const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "line" });

  gsap.set(split.lines, { yPercent: 108 });
  gsap.set([eyebrow, subtitle, bottom], { autoAlpha: 0 });
  gsap.set(eyebrow, { clipPath: "inset(0 100% 0 0)", autoAlpha: 1 });
  release();

  const tl = gsap.timeline({ defaults: { ease: "apexOut" }, delay: 0.12 });
  tl.to(eyebrow, { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "apexInOut" }, 0)
    .to(split.lines, { yPercent: 0, duration: 1.45, stagger: 0.11 }, 0.18)
    .fromTo(subtitle, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1.2 }, 0.62)
    .fromTo(bottom, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 1.1 }, 0.82);

  if (hero) {
    // One deliberate pass of light across the metal as the headline lands.
    tl.fromTo(hero.uniforms, { sweep: -0.35, intro: 1 }, { sweep: 1.35, duration: 2.6, ease: "apexInOut" }, 0.05)
      .to(hero.uniforms, { intro: 0, duration: 1.6, ease: "sine.inOut" }, 2.1);
  }
}

/* ------------------------------------------------------------------ */
/* Scroll reveals                                                      */
/* ------------------------------------------------------------------ */

function revealLines(el: Element, delay = 0) {
  const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "line" });
  gsap.set(split.lines, { yPercent: 108 });
  return gsap.to(split.lines, {
    yPercent: 0,
    duration: 1.25,
    stagger: 0.09,
    delay,
    ease: "apexOut",
    scrollTrigger: { trigger: el, start: "top 88%", once: true },
  });
}

function scrollReveals() {
  // Rules draw in from the left before the heading rises into place.
  gsap.utils.toArray<HTMLElement>(".section-head").forEach((head) => {
    gsap.set(head, { "--draw": 0 });
    const label = head.querySelector("span");
    const tl = gsap.timeline({ scrollTrigger: { trigger: head, start: "top 88%", once: true } });
    tl.to(head, { "--draw": 1, duration: 1.3, ease: "apexInOut" }, 0);
    if (label) tl.fromTo(label, { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.9, ease: "apexOut" }, 0.45);
    const h2 = head.querySelector("h2");
    if (h2) revealLines(h2, 0.15);
  });

  gsap.utils.toArray<HTMLElement>(".intro").forEach((intro) => {
    const eyebrow = intro.querySelector(".eyebrow");
    const h2 = intro.querySelector("h2");
    const copy = intro.querySelectorAll("p");
    if (eyebrow)
      gsap.fromTo(eyebrow, { clipPath: "inset(0 100% 0 0)" }, {
        clipPath: "inset(0 0% 0 0)", duration: 1, ease: "apexInOut",
        scrollTrigger: { trigger: intro, start: "top 85%", once: true },
      });
    if (h2) revealLines(h2, 0.1);
    gsap.fromTo(copy, { autoAlpha: 0, y: 22 }, {
      autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1, ease: "apexOut",
      scrollTrigger: { trigger: h2 ?? intro, start: "top 80%", once: true },
    });
  });

  ScrollTrigger.batch(".capability", {
    start: "top 90%",
    once: true,
    onEnter: (batch) =>
      gsap.fromTo(batch, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 1.15, stagger: 0.09, ease: "apexOut", overwrite: true }),
  });
  gsap.set(".capability", { autoAlpha: 0 });

  const projectsIntro = document.querySelector(".projects-intro");
  if (projectsIntro)
    gsap.fromTo(projectsIntro, { autoAlpha: 0, y: 16 }, {
      autoAlpha: 1, y: 0, duration: 1, ease: "apexOut",
      scrollTrigger: { trigger: projectsIntro, start: "top 90%", once: true },
    });

  gsap.utils.toArray<HTMLElement>(".venture").forEach((venture) => {
    const text = venture.querySelectorAll(".venture-top > div > *, .venture-link");
    const art = venture.querySelector<HTMLElement>(".venture-art");
    const img = art?.querySelector("img");
    const tl = gsap.timeline({ scrollTrigger: { trigger: venture, start: "top 84%", once: true } });
    tl.fromTo(text, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1.05, stagger: 0.07, ease: "apexOut" }, 0);
    if (art) tl.fromTo(art, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.35, ease: "apexInOut" }, 0.15);
    if (img) {
      tl.fromTo(img, { scale: 1.14 }, { scale: 1.06, duration: 1.8, ease: "apexOut" }, 0.15);
      // Gentle drift inside the frame while the banner crosses the viewport.
      gsap.fromTo(img, { yPercent: -3 }, {
        yPercent: 3, ease: "none",
        scrollTrigger: { trigger: art, start: "top bottom", end: "bottom top", scrub: true },
      });
    }
  });

  // The closing call to action is never hidden: it only eases up into place, so it stays visible
  // even if a browser renders the page bottom without firing scroll events (e.g. long screenshots).
  gsap.from(".footer-note, .footer-action", {
    y: 18, duration: 1.1, stagger: 0.1, ease: "apexOut",
    scrollTrigger: { trigger: ".footer", start: "top bottom", once: true },
  });
}

/* ------------------------------------------------------------------ */
/* Hero light: one full-screen shader over the original artwork        */
/* ------------------------------------------------------------------ */

type Uniforms = { sweep: number; intro: number; scroll: number; px: number; py: number };
type HeroLight = { uniforms: Uniforms; canvas: HTMLCanvasElement };

const VERT = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uTex;
uniform vec2 uRes, uImg, uPos, uPtr;
uniform float uTime, uSweep, uIntro, uScroll, uStrength, uSat;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main(){
  // object-fit: cover with the approved object-position, plus headroom for parallax.
  vec2 frag = vUv * uRes;
  float s = max(uRes.x / uImg.x, uRes.y / uImg.y) * (1.04 + uScroll * .06);
  vec2 size = uImg * s;
  vec2 off = (uRes - size) * uPos;
  vec2 uv = (frag - off) / size;
  uv.y = 1. - uv.y;

  vec3 base = texture(uTex, uv).rgb;
  float lum = dot(base, vec3(.299, .587, .114));

  // Brighter planes read as nearer: they shift slightly further with the pointer.
  vec2 par = uPtr * (.006 + lum * .008) + vec2(0., uScroll * .035);
  vec3 col = texture(uTex, uv - par).rgb;
  lum = dot(col, vec3(.299, .587, .114));

  // Restore warmth instead of the flat CSS wash.
  col = mix(vec3(lum), col, uSat);
  col = pow(col, vec3(.92)) * 1.12;

  // Glancing light: a soft diagonal band that only catches the brushed metal.
  float d = dot(uv, normalize(vec2(.82, -.57)));
  float ambient = .5 + .32 * sin(uTime * .22) + uPtr.x * .12;
  float pos = mix(ambient, uSweep, uIntro);
  float band = exp(-pow((d - pos * 1.25 + .2) / .085, 2.));
  float metal = smoothstep(.28, .85, lum);
  col += vec3(1., .84, .66) * band * metal * (.2 + uIntro * .45);

  // Film grain keeps the paper wash from looking digital.
  col += (hash(frag + fract(uTime) * 91.7) - .5) * .022;

  vec3 paper = vec3(.973, .973, .961);
  o = vec4(mix(paper, col, uStrength), 1.);
}`;

function createHeroLight(): HeroLight | null {
  const img = document.querySelector<HTMLImageElement>(".original-hero-art");
  const section = document.querySelector<HTMLElement>(".hero");
  if (!img || !section) return null;

  const source = new Image();
  const canvas = document.createElement("canvas");
  canvas.className = "hero-gl";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || "shader");
    return sh;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = {
    res: u("uRes"), img: u("uImg"), pos: u("uPos"), ptr: u("uPtr"), time: u("uTime"),
    sweep: u("uSweep"), intro: u("uIntro"), scroll: u("uScroll"), strength: u("uStrength"), sat: u("uSat"),
  };

  const uniforms: Uniforms = { sweep: -0.35, intro: 1, scroll: 0, px: 0, py: 0 };
  const pointer = { x: 0, y: 0 };
  const mobile = window.matchMedia("(max-width: 760px)");
  let ready = false;
  let visible = true;

  const upload = () => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform2f(U.img, source.naturalWidth, source.naturalHeight);
    resize();
    ready = true;
    img.after(canvas);
    gsap.fromTo(canvas, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2, ease: "sine.out", onComplete: () => img.classList.add("is-replaced") });
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, mobile.matches ? 1.5 : 1.75);
    const w = section.clientWidth, h = section.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform2f(U.pos, mobile.matches ? 0.65 : 0.63, 0.5);
    gl.uniform1f(U.strength, mobile.matches ? 0.6 : 0.8);
    // Small screens get the 640w file and visible compression chroma; keep colour closer to neutral there.
    gl.uniform1f(U.sat, mobile.matches ? 0.82 : 1.04);
  };
  new ResizeObserver(() => ready && resize()).observe(section);

  if (window.matchMedia("(pointer: fine)").matches) {
    section.addEventListener("pointermove", (e) => {
      const r = section.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    });
    section.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; });
  }

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(section);

  const t0 = performance.now();
  gsap.ticker.add(() => {
    if (!ready || !visible || document.hidden) return;
    uniforms.px += (pointer.x - uniforms.px) * 0.06;
    uniforms.py += (pointer.y - uniforms.py) * 0.06;
    gl.uniform2f(U.ptr, uniforms.px, -uniforms.py);
    gl.uniform1f(U.time, (performance.now() - t0) / 1000);
    gl.uniform1f(U.sweep, uniforms.sweep);
    gl.uniform1f(U.intro, uniforms.intro);
    gl.uniform1f(U.scroll, uniforms.scroll);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    ready = false;
    img.classList.remove("is-replaced");
    canvas.remove();
  });

  const go = () => {
    try { upload(); } catch (error) { console.error("[apex-motion] hero light", error); }
  };
  // Same approved artwork through the same image optimiser, at a width matched to the canvas
  // (the <img> picks a smaller srcset entry on phones, which shows compression once lit).
  const want = Math.min(1920, Math.ceil((section.clientWidth * Math.min(window.devicePixelRatio || 1, 2)) / 320) * 320);
  const widths = [640, 768, 960, 1200, 1536, 1920];
  const width = widths.find((w) => w >= want) ?? 1920;
  source.decoding = "async";
  source.addEventListener("load", go, { once: true });
  source.addEventListener("error", () => console.warn("[apex-motion] hero texture unavailable"), { once: true });
  source.src = (img.currentSrc || img.src).replace(/([?&])w=\d+/, `$1w=${width}`);

  return { uniforms, canvas };
}

function heroScroll(hero: HeroLight) {
  const section = document.querySelector(".hero");
  const inner = document.querySelector(".hero-inner");
  const st = { trigger: section, start: "top top", end: "bottom top", scrub: true };
  gsap.to(hero.uniforms, { scroll: 1, ease: "none", scrollTrigger: st });
  if (inner) gsap.to(inner, { yPercent: -10, autoAlpha: 0.35, ease: "none", scrollTrigger: st });
}

/* ------------------------------------------------------------------ */
/* Dot mark: the </ai> brand mark as a turning point cloud            */
/* ------------------------------------------------------------------ */

type Dot = { x: number; y: number; z: number; sx: number; sy: number; sz: number; d: number; c: number };

function createDotMark() {
  const wrap = document.querySelector<HTMLElement>(".hero-mark");
  const canvas = document.querySelector<HTMLCanvasElement>(".hero-dots");
  const section = document.querySelector<HTMLElement>(".hero");
  const ctx = canvas?.getContext("2d");
  if (!wrap || !canvas || !section || !ctx) return;

  const mobile = window.matchMedia("(max-width: 760px)");
  const FONT = "800 400px Oxanium";
  const SRC_W = 1700;
  const SRC_H = 640;
  const DEPTH = 150; // slab thickness in source pixels
  const COLORS = ["#e9eae4", "#c88760"]; // brackets and slash, "ai": the brand mark's own colours
  const ALPHAS = [1, 0.7, 0.4];

  let dots: Dot[] = [];
  let markW = 1;

  const build = (count: number) => {
    const off = document.createElement("canvas");
    off.width = SRC_W;
    off.height = SRC_H;
    const o = off.getContext("2d", { willReadFrequently: true });
    if (!o) return false;
    o.font = FONT;
    o.textBaseline = "alphabetic";

    // Same glyph order and tight tracking as the CSS brand mark (-.075em, "ai" -.055em).
    const glyphs: [string, number, string][] = [
      ["<", -0.075, "#ff0000"], ["/", -0.075, "#ff0000"], ["a", -0.055, "#00ff00"], ["i", -0.075, "#00ff00"], [">", 0, "#ff0000"],
    ];
    const widths = glyphs.map(([ch]) => o.measureText(ch).width);
    const total = glyphs.reduce((n, [, track], i) => n + widths[i] + track * 400, 0);
    let x = (SRC_W - total) / 2;
    glyphs.forEach(([ch, track, fill], i) => {
      o.fillStyle = fill;
      o.fillText(ch, x, SRC_H * 0.72);
      x += widths[i] + track * 400;
    });

    const data = o.getImageData(0, 0, SRC_W, SRC_H).data;
    const hit: number[] = [];
    let minX = SRC_W, maxX = 0, minY = SRC_H, maxY = 0;
    for (let i = 0; i < SRC_W * SRC_H; i++) {
      if (data[i * 4 + 3] < 128) continue;
      hit.push(i);
      const px = i % SRC_W, py = (i / SRC_W) | 0;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    if (hit.length < 2000) return false; // font did not render as expected

    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    markW = maxX - minX;
    dots = [];
    for (let n = 0; n < count; n++) {
      const i = hit[(Math.random() * hit.length) | 0];
      const px = (i % SRC_W) + Math.random(), py = ((i / SRC_W) | 0) + Math.random();
      dots.push({
        x: px - cx, y: py - cy, z: (Math.random() - 0.5) * DEPTH,
        sx: (Math.random() - 0.5) * 2600, sy: (Math.random() - 0.5) * 1700, sz: (Math.random() - 0.5) * 1800,
        d: Math.random() * 0.35,
        c: data[i * 4] > data[i * 4 + 1] ? 0 : 1,
      });
    }
    return true;
  };

  const state = { assemble: reduced ? 1 : 0, yaw: -0.28, pitch: 0.05 };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let dpr = 1;
  let visible = true;
  let ready = false;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, mobile.matches ? 1.5 : 2);
    canvas.width = Math.round(section.clientWidth * dpr);
    canvas.height = Math.round(section.clientHeight * dpr);
  };

  const ease = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);

  const draw = () => {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const small = mobile.matches;
    const size = Math.min(section.clientWidth * (small ? 0.78 : 0.45), 700) * dpr;
    const scale = size / markW;
    const cx = w * (small ? 0.5 : 0.7), cy = h * (small ? 0.28 : 0.48);
    const F = 1500;
    const cyaw = Math.cos(state.yaw), syaw = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    const dot = (small ? 1.05 : 1.25) * dpr;
    const n = dots.length;
    const X = new Float32Array(n), Y = new Float32Array(n), S = new Float32Array(n), B = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const d = dots[i];
      const e = ease((state.assemble - d.d) / 0.65);
      const ax = d.sx + (d.x - d.sx) * e, ay = d.sy + (d.y - d.sy) * e, az = d.sz + (d.z - d.sz) * e;
      const x1 = ax * cyaw + az * syaw;
      const z1 = -ax * syaw + az * cyaw;
      const y1 = ay * cp - z1 * sp;
      const z2 = ay * sp + z1 * cp;
      const k = F / (F + z2);
      X[i] = cx + x1 * k * scale;
      Y[i] = cy + y1 * k * scale;
      S[i] = dot * k * (0.55 + 0.45 * e);
      B[i] = d.c * 3 + (z2 < -45 ? 0 : z2 < 45 ? 1 : 2);
    }
    for (let b = 0; b < 6; b++) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) if (B[i] === b) ctx.rect(X[i] - S[i], Y[i] - S[i], S[i] * 2, S[i] * 2);
      ctx.globalAlpha = ALPHAS[b % 3];
      ctx.fillStyle = COLORS[(b / 3) | 0];
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const t0 = performance.now();
  const frame = () => {
    requestAnimationFrame(frame);
    if (!ready || !visible || document.hidden) return;
    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;
    const t = (performance.now() - t0) / 1000;
    state.yaw = Math.sin(t * 0.42) * 0.55 + pointer.sx * 0.3;
    state.pitch = Math.sin(t * 0.31 + 1.2) * 0.09 - pointer.sy * 0.14;
    draw();
  };

  const start = () => {
    if (!build(mobile.matches ? 4200 : 12000)) return;
    resize();
    new ResizeObserver(() => {
      resize();
      if (reduced) draw();
    }).observe(section);
    ready = true;
    draw();
    wrap.classList.add("is-ready");
    if (reduced) return;
    if (window.matchMedia("(pointer: fine)").matches) {
      section.addEventListener("pointermove", (e) => {
        const r = section.getBoundingClientRect();
        pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      });
      section.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; });
    }
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(section);
    gsap.to(state, { assemble: 1, duration: 2.8, ease: "power2.out", delay: 0.25 });
    requestAnimationFrame(frame);
  };

  // Wait for the brand font so the dots are sampled from Oxanium, not a fallback face.
  (document.fonts?.load(FONT, "</ai>") ?? Promise.resolve([])).then((faces) => {
    if (faces.length) start();
  }).catch(() => undefined);
}

boot();
