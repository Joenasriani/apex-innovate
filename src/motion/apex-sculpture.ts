/**
 * Apex Innovate — the copper sculpture as a real-time scene.
 *
 * A modelled interpretation of the approved hero artwork (two leaning copper blades and a steel
 * monolith) lives on a fixed stage behind the page. Scrolling moves the camera between authored
 * keyframes, one per section: the hero, the company introduction, each of the six capabilities,
 * the approach, collaboration, projects and the closing call to action. Hovering a capability
 * relights the sculpture from that capability's angle.
 *
 * Progressive enhancement: the original hero photograph stays in the HTML and remains the
 * experience for reduced motion, missing WebGL, or a failed load. Built to public/apex-sculpture.js.
 */
import {
  ACESFilmicToneMapping, BoxGeometry, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Fog, Group,
  Mesh, MeshPhysicalMaterial, PCFShadowMap, ShadowMaterial, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, PointLight, RepeatWrapping, Scene, Shape, SpotLight, SRGBColorSpace, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

type Key = { az: number; el: number; dist: number; ty: number; shift: number; veil: number; light: number };
type Anchor = { el: Element; key: Key; y: number };

const PAPER = 0xf8f8f5;
const root = document.documentElement;

function boot() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!document.querySelector(".hero")) return;
  const nav = navigator as Navigator & { deviceMemory?: number };
  if ((nav.deviceMemory && nav.deviceMemory < 3) || (nav.hardwareConcurrency && nav.hardwareConcurrency < 3)) return;
  try {
    start();
  } catch (error) {
    console.error("[apex-sculpture]", error);
    teardown();
  }
}

let canvas: HTMLCanvasElement | null = null;
let veil: HTMLDivElement | null = null;

function teardown() {
  root.classList.remove("sculpture-on");
  canvas?.remove();
  veil?.remove();
}

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */

/** Brushed-metal grain: fine horizontal streaks, used for roughness and a whisper of colour. */
function brushedTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#8a8a8a";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    const y = Math.random() * 512;
    const v = 100 + Math.random() * 110;
    g.strokeStyle = `rgba(${v},${v},${v},${0.05 + Math.random() * 0.16})`;
    g.lineWidth = Math.random() < 0.9 ? 0.6 : 1.4;
    g.beginPath();
    const x = Math.random() * 512;
    g.moveTo(x - 260, y);
    g.lineTo(x + 260, y + (Math.random() - 0.5) * 1.5);
    g.stroke();
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(3, 5);
  t.anisotropy = 8;
  return t;
}

function blade(width: number, height: number, apexX: number, material: MeshPhysicalMaterial) {
  const s = new Shape();
  s.moveTo(0, 0);
  s.lineTo(width, 0);
  s.lineTo(apexX, height);
  s.closePath();
  const geo = new ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
  geo.translate(-apexX, 0, 0);
  const m = new Mesh(geo, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/* ------------------------------------------------------------------ */
/* Choreography                                                        */
/* ------------------------------------------------------------------ */

const K = (az: number, el: number, dist: number, ty: number, shift: number, veil: number, light: number): Key =>
  ({ az, el, dist, ty, shift, veil, light });

function buildAnchors(): Anchor[] {
  const list: Anchor[] = [];
  const add = (sel: string | Element | null, key: Key) => {
    const el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (el) list.push({ el, key, y: 0 });
  };
  add(".hero", K(0.62, 0.12, 14.2, 1.55, 0.23, 0, 0.75));
  add("#company", K(1.05, 0.2, 12.5, 2.0, 0.24, 0.9, 1.2));
  document.querySelectorAll("#capabilities .capability").forEach((el, i) =>
    add(el, K(1.55 + i * 0.6, 0.06 + 0.06 * (i % 3), 10.2 - i * 0.35, 1.75, 0.25, 0, 2.2 + i * 0.75)));
  add("#approach", K(0.18, 0.05, 8.2, 1.7, 0.27, 0.1, 0.2));
  document.querySelectorAll("#approach .capability").forEach((el, i) =>
    add(el, K(0.05 - i * 0.22, 0.04 + i * 0.03, 7.6 - i * 0.3, 1.65 + i * 0.06, 0.27, 0.1, 0.4 - i * 0.5)));
  add("#collaboration", K(-0.6, 0.3, 15, 2.1, 0.2, 0.9, -1.2));
  add("#projects", K(-0.2, 0.36, 24, 2.2, 0.1, 0.95, -0.6));
  add(".footer", K(0.32, 0.1, 15, 1.7, 0.31, 0, 0.55));
  return list;
}

const smooth = (a: number, b: number, t: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

function start() {
  canvas = document.createElement("canvas");
  canvas.className = "sculpture-gl";
  canvas.setAttribute("aria-hidden", "true");
  veil = document.createElement("div");
  veil.className = "sculpture-veil";
  veil.setAttribute("aria-hidden", "true");

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  const desktop = window.matchMedia("(min-width: 1024px)");
  const dprCap = () => (desktop.matches ? 1.75 : 1.5);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap()));
  renderer.setClearColor(PAPER, 1);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  scene.background = new Color(PAPER);
  scene.fog = new Fog(PAPER, 14, 40);
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 1.35;
  pmrem.dispose();

  const camera = new PerspectiveCamera(30, 1, 0.1, 120);

  /* Sculpture */
  const grain = brushedTexture();
  const copper = new MeshPhysicalMaterial({
    color: 0xd99a72, metalness: 1, roughness: 0.3, roughnessMap: grain, bumpMap: grain, bumpScale: 0.25,
    clearcoat: 0.25, clearcoatRoughness: 0.4, anisotropy: 0.6,
  });
  const copperDeep = copper.clone();
  copperDeep.color = new Color(0xc98458);
  const steel = new MeshPhysicalMaterial({
    color: 0xd2d4d6, metalness: 1, roughness: 0.42, roughnessMap: grain, bumpMap: grain, bumpScale: 0.18,
  });

  const sculpture = new Group();
  const bladeA = blade(3.9, 4.4, 2.75, copper);
  bladeA.position.set(-0.55, 0, -0.75);
  bladeA.rotation.set(0, -0.42, -0.04);
  const bladeB = blade(3.2, 3.85, 0.7, copperDeep);
  bladeB.position.set(0.7, 0, -0.05);
  bladeB.rotation.set(0, 0.95, 0.05);
  const monolith = new Mesh(new BoxGeometry(0.58, 3.1, 0.44), steel);
  monolith.position.set(0.32, 1.55, 0.82);
  monolith.rotation.y = 0.28;
  monolith.castShadow = monolith.receiveShadow = true;
  sculpture.add(bladeA, bladeB, monolith);
  sculpture.position.y = 0;
  scene.add(sculpture);

  /* Floor: shadow only, so the sculpture stands on the page itself */
  const floor = new Mesh(new PlaneGeometry(90, 90), new ShadowMaterial({ color: 0x5a3a26, opacity: 0.1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  /* Light */
  const key = new SpotLight(0xffe2c4, 140, 40, 0.55, 0.85, 1.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0004;
  key.shadow.radius = 6;
  key.target = sculpture;
  scene.add(key);
  const fill = new DirectionalLight(0xdfe6ee, 0.35);
  fill.position.set(-6, 4, 5);
  scene.add(fill);
  const rake = new PointLight(0xffc896, 0, 9, 1.4);
  scene.add(rake);

  /* Mount */
  document.body.prepend(veil);
  document.body.prepend(canvas);

  const anchors = buildAnchors();
  const measure = () => {
    const vh = window.innerHeight;
    anchors.forEach((a, i) => {
      a.y = i === 0 ? 0 : a.el.getBoundingClientRect().top + window.scrollY - vh * 0.42;
    });
  };
  const resize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap()));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    measure();
  };
  window.addEventListener("resize", resize);
  new ResizeObserver(() => measure()).observe(document.body);
  document.fonts?.ready.then(measure);
  resize();

  /* Pointer and capability hover */
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  if (window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }
  let hoverTarget = 0, hover = 0, hoverAngle = 0;
  document.querySelectorAll("#capabilities .capability").forEach((el, i) => {
    el.addEventListener("pointerenter", () => { hoverTarget = 1; hoverAngle = 2.2 + i * 0.75 + 0.9; });
    el.addEventListener("pointerleave", () => { hoverTarget = 0; });
  });

  /* State */
  const cur: Key = { ...anchors[0].key, dist: anchors[0].key.dist + 4.5, el: anchors[0].key.el + 0.12 };
  const tgt: Key = { ...anchors[0].key };
  const target = new Vector3();
  const t0 = performance.now();
  let last = t0;
  let shown = false;
  let introStart = 0;

  const sample = (y: number) => {
    let i = 0;
    while (i < anchors.length - 1 && y >= anchors[i + 1].y) i++;
    const a = anchors[i], b = anchors[Math.min(i + 1, anchors.length - 1)];
    const span = Math.max(1, b.y - a.y);
    const t = a === b ? 0 : smooth(0.12, 0.88, (y - a.y) / span);
    (Object.keys(tgt) as (keyof Key)[]).forEach((k) => { tgt[k] = mix(a.key[k], b.key[k], t); });
    if (!desktop.matches) {
      // Small screens: text spans the full width. The sculpture sits on the right edge, partly
      // cropped, and is veiled behind dense text so copy always wins.
      const near = t < 0.5 ? a.el : b.el;
      const quiet = near.classList.contains("hero") ? 0.3 : near.classList.contains("footer") ? 0.62 : 0.84;
      tgt.shift = 0.3;
      tgt.dist *= 1.12;
      tgt.veil = Math.max(tgt.veil, quiet);
    }
  };

  const frame = () => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (document.hidden) return;

    sample(window.scrollY);
    const damp = 1 - Math.exp(-dt * 3.4);
    (Object.keys(cur) as (keyof Key)[]).forEach((k) => { cur[k] += (tgt[k] - cur[k]) * damp; });
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 2.5));
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 2.5));
    hover += (hoverTarget - hover) * (1 - Math.exp(-dt * 5));

    // Camera on a sphere around the sculpture, nudged by the pointer.
    const az = cur.az + pointer.sx * 0.07;
    const el = Math.max(0.01, cur.el - pointer.sy * 0.035);
    target.set(0, cur.ty, 0);
    camera.position.set(
      target.x + Math.sin(az) * Math.cos(el) * cur.dist,
      target.y + Math.sin(el) * cur.dist,
      target.z + Math.cos(az) * Math.cos(el) * cur.dist,
    );
    camera.lookAt(target);
    // Lateral framing without moving the camera: the sculpture sits in the open side of the layout.
    const w = window.innerWidth, h = window.innerHeight;
    camera.setViewOffset(w, h, -cur.shift * w, 0, w, h);

    // Key light orbits with the section; hovering a capability swings it to that pillar's angle.
    const la = mix(cur.light, hoverAngle, hover * 0.85);
    key.position.set(Math.sin(la) * 6.5, 10.5, Math.cos(la) * 6.5);
    key.intensity = 140 + hover * 70;

    // A close raking light: one pass on arrival, then a slow ambient drift across the blades.
    const t = (now - t0) / 1000;
    const intro = introStart ? Math.min(1, (now - introStart) / 2800) : 0;
    const sweep = intro < 1 ? mix(-4.5, 4.5, smooth(0, 1, intro)) : Math.sin(t * 0.21) * 3.2;
    rake.position.set(sweep, 2.4 + Math.sin(t * 0.33) * 0.6, 1.9);
    rake.intensity = (intro < 1 ? 28 : 12) + hover * 18;

    veil!.style.opacity = cur.veil.toFixed(3);
    renderer.render(scene, camera);

    if (!shown) {
      shown = true;
      introStart = performance.now();
      requestAnimationFrame(() => {
        root.classList.add("sculpture-on");
        document.dispatchEvent(new CustomEvent("apex:sculpture-ready"));
      });
    }
  };

  renderer.setAnimationLoop(frame);

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    renderer.setAnimationLoop(null);
    teardown();
    document.dispatchEvent(new CustomEvent("apex:sculpture-lost"));
  });

}

boot();
