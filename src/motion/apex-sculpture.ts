/**
 * Apex Innovate — the bronze pyramid as a real-time scene.
 *
 * A solid bronze pyramid with a polished capstone (the apex) stands on a fixed stage behind the
 * page, lit by a warm softbox studio. Scrolling moves the camera between authored keyframes, one
 * per section: the hero, the company introduction, each of the six capabilities, the approach,
 * collaboration, projects and the closing call to action. Hovering a capability relights the
 * pyramid from that capability's angle.
 *
 * Progressive enhancement: the original hero photograph stays in the HTML and remains the
 * experience for reduced motion, missing WebGL, or a failed load. Built to public/apex-sculpture.js.
 */
import {
  ACESFilmicToneMapping, BackSide, CanvasTexture, Color, CylinderGeometry, DirectionalLight, DoubleSide, Fog, Group,
  Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator,
  PointLight, RepeatWrapping, Scene, ShaderMaterial, ShadowMaterial, SphereGeometry, SpotLight, SRGBColorSpace,
  Vector3, WebGLRenderer,
} from "three";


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

/** Warm paper studio with softboxes for reflections (after Dioramas' studioEnvironment, MIT). */
function studio() {
  const s = new Scene();
  const dome = new Mesh(new SphereGeometry(20, 48, 24), new ShaderMaterial({
    side: BackSide, depthWrite: false,
    uniforms: { top: { value: new Color(0xf4efe7) }, bottom: { value: new Color(0x4a3a2e) } },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(bottom, top, smoothstep(-0.5, 0.7, vP.y)), 1.); }",
  }));
  s.add(dome);
  const panels: [number[], number[], number, number][] = [
    [[0, 7, 5], [9, 3], 4, 0xffffff],
    [[-8, 2.5, 1], [3, 7], 3, 0xfff0dc],
    [[8, 3, -2], [2.5, 7], 2.2, 0xffe2c4],
    [[0, 1.5, -9], [10, 1.2], 1.6, 0xffd9b0],
  ];
  for (const [pos, size, k, c] of panels) {
    const m = new Mesh(new PlaneGeometry(size[0], size[1]), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide }));
    m.position.set(pos[0], pos[1], pos[2]);
    m.lookAt(0, 0, 0);
    s.add(m);
  }
  return s;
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
  add(".hero", K(0.62, 0.16, 15.5, 1.75, 0.23, 0, 0.75));
  add("#company", K(1.05, 0.2, 12.5, 2.0, 0.24, 0.9, 1.2));
  document.querySelectorAll("#capabilities .capability").forEach((el, i) =>
    add(el, K(1.55 + i * 0.6, 0.06 + 0.06 * (i % 3), 13.2 - i * 0.3, 1.8, 0.25, 0, 2.2 + i * 0.75)));
  add("#approach", K(0.18, 0.05, 11.5, 1.8, 0.27, 0.1, 0.2));
  document.querySelectorAll("#approach .capability").forEach((el, i) =>
    add(el, K(0.05 - i * 0.22, 0.04 + i * 0.03, 11 - i * 0.4, 1.75 + i * 0.05, 0.27, 0.1, 0.4 - i * 0.5)));
  add("#collaboration", K(-0.6, 0.3, 15, 2.1, 0.2, 0.9, -1.2));
  add("#projects", K(-0.2, 0.36, 24, 2.2, 0.1, 0.95, -0.6));
  add(".footer", K(0.32, 0.1, 18, 1.8, 0.33, 0, 0.55));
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
  scene.environment = pmrem.fromScene(studio(), 0.04).texture;
  scene.environmentIntensity = 1.1;
  pmrem.dispose();

  const camera = new PerspectiveCamera(30, 1, 0.1, 120);

  /* The bronze pyramid: a solid body and a polished capstone that catches the light at the apex. */
  const grain = brushedTexture();
  const bronze = new MeshPhysicalMaterial({
    color: 0xb9804a, metalness: 1, roughness: 0.3, roughnessMap: grain, bumpMap: grain, bumpScale: 0.12,
    clearcoat: 0.35, clearcoatRoughness: 0.35,
  });
  const capMat = new MeshPhysicalMaterial({ color: 0xe0ad74, metalness: 1, roughness: 0.08, clearcoat: 0.6, clearcoatRoughness: 0.1 });

  const sculpture = new Group();
  const H = 3.6, B = 3.4; // height, base width
  const CAP = 0.16; // capstone share of height
  const r = B / Math.SQRT2; // cone radius whose 4 segments give a square base of width B
  const bodyH = H * (1 - CAP);
  const body = new Mesh(new CylinderGeometry(r * CAP, r, bodyH, 4, 1), bronze);
  body.position.y = bodyH / 2;
  const capH = H * CAP - 0.035; // hairline gap below the capstone
  const cap = new Mesh(new CylinderGeometry(0, r * CAP * 0.985, capH, 4, 1), capMat);
  cap.position.y = H - capH / 2;
  for (const m of [body, cap]) {
    m.rotation.y = Math.PI / 4;
    m.castShadow = m.receiveShadow = true;
    sculpture.add(m);
  }
  sculpture.rotation.y = 0.35;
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
  let lower = 0, vlow = 0;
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
      const hero = near.classList.contains("hero");
      const quiet = hero ? 0.04 : near.classList.contains("footer") ? 0.62 : 0.84;
      // Phones: the pyramid sits beneath the hero copy, then moves to the right edge behind text.
      tgt.shift = hero ? 0.12 : 0.3;
      tgt.dist *= hero ? 1.45 : 1.12;
      lower = hero ? 0.3 : 0;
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
    vlow += ((desktop.matches ? 0 : lower) - vlow) * damp;
    camera.setViewOffset(w, h, -cur.shift * w, -vlow * h, w, h);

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

    sculpture.rotation.y = 0.35 + (now - t0) / 1000 * 0.06;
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
