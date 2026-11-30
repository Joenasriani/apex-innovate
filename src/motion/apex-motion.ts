/**
 * Apex Innovate homepage motion layer (progressive enhancement).
 *
 * The homepage HTML is complete and readable without this script. When it runs, it adds:
 *  1. A light pass over the original copper hero artwork, drawn in a single WebGL shader. The
 *     source image is the same approved artwork the <img> already shows, read unchanged as a texture.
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

function release() {
  root.classList.remove("motion-pending");
}

// Invoked at the end of the file, after the shader sources and helpers are initialised.
function boot() {
  if (reduced || !document.querySelector(".hero")) return release();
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

  const lenis = new Lenis({
    lerp: 0.095,
    anchors: { offset: -32 },
    prevent: (node: HTMLElement) => !!node.closest?.("#apex-desk"),
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  const hero = createHeroLight();
  // When the 3D sculpture takes the stage, retire the 2D light layer and re-measure the new layout.
  document.addEventListener("apex:sculpture-ready", () => {
    ScrollTrigger.refresh();
    if (!hero) return;
    gsap.to(hero.canvas, {
      autoAlpha: 0, duration: 1.4, ease: "sine.inOut",
      onComplete: () => { hero.dispose(); },
    });
  }, { once: true });
  introTimeline(hero);
  scrollReveals();
  if (hero) heroScroll(hero);

  // Fonts change line breaks; re-measure once they settle.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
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

  const footerTitle = document.querySelector(".footer-title");
  if (footerTitle) revealLines(footerTitle);
  gsap.fromTo(".footer-note, .footer-action", { autoAlpha: 0, y: 18 }, {
    autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1, ease: "apexOut",
    scrollTrigger: { trigger: ".footer", start: "top 80%", once: true },
  });
}

/* ------------------------------------------------------------------ */
/* Hero light: one full-screen shader over the original artwork        */
/* ------------------------------------------------------------------ */

type Uniforms = { sweep: number; intro: number; scroll: number; px: number; py: number };
type HeroLight = { uniforms: Uniforms; canvas: HTMLCanvasElement; dispose: () => void };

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
  const draw = () => {
    if (!ready || !visible || document.hidden) return;
    uniforms.px += (pointer.x - uniforms.px) * 0.06;
    uniforms.py += (pointer.y - uniforms.py) * 0.06;
    gl.uniform2f(U.ptr, uniforms.px, -uniforms.py);
    gl.uniform1f(U.time, (performance.now() - t0) / 1000);
    gl.uniform1f(U.sweep, uniforms.sweep);
    gl.uniform1f(U.intro, uniforms.intro);
    gl.uniform1f(U.scroll, uniforms.scroll);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  gsap.ticker.add(draw);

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

  const dispose = () => {
    ready = false;
    gsap.ticker.remove(draw);
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  return { uniforms, canvas, dispose };
}

function heroScroll(hero: HeroLight) {
  const section = document.querySelector(".hero");
  const inner = document.querySelector(".hero-inner");
  const st = { trigger: section, start: "top top", end: "bottom top", scrub: true };
  gsap.to(hero.uniforms, { scroll: 1, ease: "none", scrollTrigger: st });
  if (inner) gsap.to(inner, { yPercent: -10, autoAlpha: 0.35, ease: "none", scrollTrigger: st });
}

boot();
