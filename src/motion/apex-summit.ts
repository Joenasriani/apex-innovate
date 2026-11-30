/**
 * Apex Innovate — "the apex": a faceted copper summit and the descent from vision to delivery.
 *
 * The page opens on the peak. As the visitor scrolls, a lit trail is drawn down the mountain and the
 * camera follows it, circling the summit. At each of the six capabilities the trail reaches a
 * landmark built for that capability; the four approach steps are markers at base camp; the
 * closing section turns back to look up at the whole peak with the full trail behind it.
 *
 * Progressive enhancement: the original hero photograph stays in the HTML and remains the
 * experience for reduced motion, missing WebGL, low-power devices or a failed load.
 * Built to public/apex-summit.js by `npm run build:motion`.
 */
import {
  ACESFilmicToneMapping, BoxGeometry, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry,
  DirectionalLight, DoubleSide, Float32BufferAttribute, Fog, Group, LineBasicMaterial, LineSegments, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator,
  PointLight, Raycaster, Scene, ShaderMaterial, ShadowMaterial, SphereGeometry, SRGBColorSpace, TorusGeometry,
  TubeGeometry, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const PAPER = 0xf8f8f5;
const H = 14; // summit height
const R = 9.6; // base radius
const root = document.documentElement;

/* ------------------------------------------------------------------ */
/* Utilities                                                           */
/* ------------------------------------------------------------------ */

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const smooth = (a: number, b: number, t: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/* ------------------------------------------------------------------ */
/* Mountain                                                            */
/* ------------------------------------------------------------------ */

function buildMountain(material: MeshPhysicalMaterial) {
  const rand = rng(1907);
  const rings = 12, segs = 12;
  const copper = new Color(0xc27a4e), deep = new Color(0x8a4a2a), stone = new Color(0xe3ddd2);
  const grid: Vector3[][] = [];
  for (let j = 0; j < rings; j++) {
    const h = j / rings;
    const row: Vector3[] = [];
    for (let k = 0; k < segs; k++) {
      const edge = j === 0 ? 0.25 : 1;
      const a = ((k + (rand() - 0.5) * 0.55 * edge) / segs) * Math.PI * 2;
      const r = R * Math.pow(1 - h, 1.12) * (1 + (rand() - 0.5) * 0.28 * (1 - h * 0.6));
      const y = j === 0 ? 0 : H * h + (rand() - 0.5) * 0.7;
      row.push(new Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    grid.push(row);
  }
  const apex = new Vector3(0.35, H, -0.2);
  const pos: number[] = [], col: number[] = [];
  const shade = (v: Vector3, face: number) => {
    const h = v.y / H;
    const c = stone.clone().lerp(copper, smooth(0.04, 0.5, h)).lerp(deep, face * 0.55 * smooth(0.15, 1, h));
    col.push(c.r, c.g, c.b);
  };
  const tri = (a: Vector3, b: Vector3, c: Vector3) => {
    const face = rand();
    for (const v of [a, b, c]) { pos.push(v.x, v.y, v.z); shade(v, face); }
  };
  for (let j = 0; j < rings - 1; j++)
    for (let k = 0; k < segs; k++) {
      const a = grid[j][k], b = grid[j][(k + 1) % segs], c = grid[j + 1][k], d = grid[j + 1][(k + 1) % segs];
      tri(a, c, b); tri(b, c, d);
    }
  for (let k = 0; k < segs; k++) tri(grid[rings - 1][k], apex, grid[rings - 1][(k + 1) % segs]);
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mesh = new Mesh(geo, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return { mesh, apex };
}

/** Samples a descending spiral and projects it onto the actual mountain surface. */
function buildTrail(mountain: Mesh) {
  const ray = new Raycaster();
  const points: Vector3[] = [];
  const normals: Vector3[] = [];
  const N = 180;
  mountain.updateMatrixWorld();
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const y = mix(H - 0.75, 0.35, Math.pow(s, 0.92));
    const a = 0.9 - s * Math.PI * 2 * 2.15;
    const from = new Vector3(Math.cos(a) * 40, y, Math.sin(a) * 40);
    ray.set(from, new Vector3(-Math.cos(a), 0, -Math.sin(a)));
    const hit = ray.intersectObject(mountain, false)[0];
    if (!hit) continue;
    const n = hit.face!.normal.clone().transformDirection(mountain.matrixWorld);
    points.push(hit.point.clone().addScaledVector(n, 0.1));
    const radial = new Vector3(Math.cos(a), 0, Math.sin(a));
    const face = new Vector3(n.x, 0, n.z).normalize();
    normals.push(radial.multiplyScalar(0.45).addScaledVector(face, 0.55).normalize());
  }
  const curve = new CatmullRomCurve3(points, false, "centripetal");
  const frameAt = (s: number) => {
    const i = Math.min(normals.length - 1, Math.max(0, Math.round(s * (normals.length - 1))));
    return { p: curve.getPointAt(clamp01(s)), n: normals[i].clone() };
  };
  return { curve, frameAt };
}

/* ------------------------------------------------------------------ */
/* Landmarks: one per capability                                       */
/* ------------------------------------------------------------------ */

type Landmark = { group: Group; s: number; update: (t: number, active: number) => void };

function materials() {
  const copper = new MeshPhysicalMaterial({ color: 0xd8976c, metalness: 1, roughness: 0.28, clearcoat: 0.3 });
  const steel = new MeshPhysicalMaterial({ color: 0xd5d7d9, metalness: 1, roughness: 0.35 });
  const paper = new MeshPhysicalMaterial({ color: 0xf1ede6, metalness: 0, roughness: 0.6 });
  const light = new MeshBasicMaterial({ color: 0xffd2a6, toneMapped: false, transparent: true });
  const glass = new MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transmission: 1, thickness: 0.6, ior: 1.5 });
  return { copper, steel, paper, light, glass };
}
type Mats = ReturnType<typeof materials>;

/** 01 AI & Automation — a lattice of nodes whose connections pulse. */
function aiLattice(m: Mats) {
  const g = new Group();
  const rand = rng(11);
  const nodes: Vector3[] = [new Vector3()];
  for (let i = 0; i < 17; i++) {
    const v = new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(0.45 + rand() * 0.35);
    nodes.push(v);
  }
  const dots = nodes.map((v, i) => {
    const d = new Mesh(new SphereGeometry(i === 0 ? 0.09 : 0.045, 12, 8), i === 0 ? m.copper : m.light.clone());
    d.position.copy(v);
    g.add(d);
    return d;
  });
  const seg: number[] = [];
  nodes.forEach((a, i) => {
    nodes.map((b, j) => ({ j, d: a.distanceTo(b) })).filter((x) => x.j !== i).sort((x, y) => x.d - y.d).slice(0, 3)
      .forEach(({ j }) => { if (j > i) seg.push(a.x, a.y, a.z, nodes[j].x, nodes[j].y, nodes[j].z); });
  });
  const lg = new BufferGeometry();
  lg.setAttribute("position", new Float32BufferAttribute(seg, 3));
  const lm = new LineBasicMaterial({ color: 0xc8875f, transparent: true, opacity: 0.35 });
  g.add(new LineSegments(lg, lm));
  g.position.y = 0.95;
  return {
    group: g,
    update: (t: number, a: number) => {
      g.rotation.y = t * 0.25;
      g.rotation.x = Math.sin(t * 0.3) * 0.15;
      lm.opacity = 0.25 + a * 0.6;
      dots.forEach((d, i) => {
        if (i === 0) return;
        const p = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
        (d.material as MeshBasicMaterial).opacity = 0.35 + a * 0.65 * p;
        d.scale.setScalar(1 + a * p * 0.6);
      });
    },
  };
}

/** 02 Innovation & Strategy — a prism that splits a single beam into directions. */
function strategyPrism(m: Mats) {
  const g = new Group();
  const prism = new Mesh(new CylinderGeometry(0.42, 0.42, 0.85, 3), m.glass);
  prism.rotation.z = Math.PI / 2;
  prism.position.y = 0.9;
  prism.castShadow = true;
  g.add(prism);
  const beam = (len: number, w = 0.022) => {
    const b = new Mesh(new BoxGeometry(len, w, w), m.light.clone());
    b.geometry.translate(len / 2, 0, 0);
    return b;
  };
  const incoming = beam(1.4, 0.03);
  incoming.position.set(-1.6, 0.9, 0);
  g.add(incoming);
  const rays = [-0.32, 0, 0.32].map((angle, i) => {
    const r = beam(1.5 - i * 0.1);
    r.position.set(0.15, 0.9, 0);
    r.rotation.z = angle;
    g.add(r);
    return r;
  });
  return {
    group: g,
    update: (t: number, a: number) => {
      prism.rotation.y = Math.sin(t * 0.4) * 0.25;
      (incoming.material as MeshBasicMaterial).opacity = 0.35 + a * 0.65;
      rays.forEach((r, i) => {
        r.scale.x = 0.1 + a * (0.9 + 0.1 * Math.sin(t * 2 + i));
        (r.material as MeshBasicMaterial).opacity = a;
      });
    },
  };
}

/** 03 Software & Product — modules that assemble into a structure when reached. */
function softwareModules(m: Mats) {
  const g = new Group();
  const rand = rng(33);
  const blocks: { mesh: Mesh; home: Vector3; off: Vector3; spin: number }[] = [];
  const size = 0.3;
  for (let y = 0; y < 3; y++)
    for (let x = 0; x < 3 - y; x++)
      for (let z = 0; z < 2; z++) {
        const mesh = new Mesh(new BoxGeometry(size * 0.94, size * 0.94, size * 0.94), (x + y + z) % 2 ? m.copper : m.paper);
        mesh.castShadow = mesh.receiveShadow = true;
        const home = new Vector3((x - (2 - y) / 2) * size, y * size + size / 2, (z - 0.5) * size);
        const off = new Vector3((rand() - 0.5) * 1.6, 0.8 + rand() * 1.2, (rand() - 0.5) * 1.6);
        blocks.push({ mesh, home, off, spin: (rand() - 0.5) * 3 });
        g.add(mesh);
      }
  return {
    group: g,
    update: (t: number, a: number) => {
      blocks.forEach((b, i) => {
        const k = smooth(0, 1, clamp01(a * 1.25 - i * 0.02));
        b.mesh.position.copy(b.home).addScaledVector(b.off, 1 - k);
        b.mesh.position.y += Math.sin(t * 1.2 + i) * 0.04 * (1 - k);
        b.mesh.rotation.set(b.spin * (1 - k), b.spin * 0.6 * (1 - k), 0);
      });
    },
  };
}

/** 04 Creative Technology & Digital Experiences — a floating portal of moving light. */
function creativePortal(m: Mats) {
  const g = new Group();
  const w = 1.1, h = 1.5, t = 0.05;
  const bars = [[w, t, 0, h / 2], [w, t, 0, -h / 2], [t, h, -w / 2, 0], [t, h, w / 2, 0]];
  bars.forEach(([bw, bh, x, y]) => {
    const b = new Mesh(new BoxGeometry(bw, bh, t), m.copper);
    b.position.set(x, y, 0);
    b.castShadow = true;
    g.add(b);
  });
  const shader = new ShaderMaterial({
    transparent: true, side: DoubleSide, toneMapped: false,
    uniforms: { uTime: { value: 0 }, uActive: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `varying vec2 vUv; uniform float uTime, uActive;
      void main(){
        float w = sin(vUv.y * 9. - uTime * 1.6 + sin(vUv.x * 5. + uTime) * 1.4) * .5 + .5;
        vec3 c = mix(vec3(.97,.94,.89), vec3(.86,.55,.36), w);
        c = mix(c, vec3(1.,.86,.7), smoothstep(.85,1.,w));
        gl_FragColor = vec4(c, .22 + uActive * .7);
      }`,
  });
  const screen = new Mesh(new PlaneGeometry(w - t, h - t), shader);
  g.add(screen);
  g.position.y = 1.15;
  return {
    group: g,
    update: (time: number, a: number) => {
      shader.uniforms.uTime.value = time;
      shader.uniforms.uActive.value = a;
      g.position.y = 1.15 + Math.sin(time * 0.9) * 0.08;
      g.rotation.y = Math.sin(time * 0.35) * 0.3;
    },
  };
}

/** 05 Digital Commerce — parcels flowing around a continuous loop. */
function commerceLoop(m: Mats) {
  const g = new Group();
  const ring = new Mesh(new TorusGeometry(0.62, 0.025, 8, 64), m.steel);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.55;
  g.add(ring);
  const parcels = Array.from({ length: 7 }, (_, i) => {
    const p = new Mesh(new BoxGeometry(0.16, 0.12, 0.16), i % 2 ? m.copper : m.paper);
    p.castShadow = true;
    g.add(p);
    return p;
  });
  const hub = new Mesh(new CylinderGeometry(0.16, 0.22, 0.5, 6), m.copper);
  hub.position.y = 0.25;
  g.add(hub);
  let phase = 0;
  return {
    group: g,
    update: (t: number, a: number) => {
      phase += 0.004 + a * 0.016;
      parcels.forEach((p, i) => {
        const ang = phase * Math.PI * 2 + (i / parcels.length) * Math.PI * 2;
        p.position.set(Math.cos(ang) * 0.62, 0.64, Math.sin(ang) * 0.62);
        p.rotation.y = -ang;
      });
    },
  };
}

/** 06 Marketing & Brand — a mast broadcasting expanding signal rings. */
function brandMast(m: Mats) {
  const g = new Group();
  const mast = new Mesh(new CylinderGeometry(0.025, 0.06, 1.6, 8), m.steel);
  mast.position.y = 0.8;
  mast.castShadow = true;
  g.add(mast);
  const tip = new Mesh(new SphereGeometry(0.07, 16, 10), m.light.clone());
  tip.position.y = 1.62;
  g.add(tip);
  const rings = Array.from({ length: 3 }, () => {
    const r = new Mesh(new TorusGeometry(0.2, 0.012, 6, 48), new MeshBasicMaterial({ color: 0xc27a4e, transparent: true, depthWrite: false }));
    r.position.y = 1.62;
    g.add(r);
    return r;
  });
  return {
    group: g,
    update: (t: number, a: number) => {
      rings.forEach((r, i) => {
        const k = (t * 0.45 + i / rings.length) % 1;
        r.scale.setScalar(0.4 + k * 6 * (0.4 + a * 0.6));
        r.rotation.x = Math.PI / 2 + Math.sin(t * 0.3 + i) * 0.1;
        (r.material as MeshBasicMaterial).opacity = (1 - k) * (0.15 + a * 0.75);
      });
      (tip.material as MeshBasicMaterial).opacity = 0.5 + a * 0.5 * (0.6 + 0.4 * Math.sin(t * 4));
    },
  };
}

/* ------------------------------------------------------------------ */
/* Choreography                                                        */
/* ------------------------------------------------------------------ */

/** s: position on the trail (0 summit → 1 base); dist/lift/az: camera relative to the trail;
 *  look: 0 = look at the trail point, 1 = look at the mountain's centre; shift: lateral framing. */
type Key = { s: number; dist: number; lift: number; az: number; look: number; shift: number; veil: number; side: number };
type Anchor = { el: Element; key: Key; y: number };

const CAP_S = [0.15, 0.27, 0.39, 0.51, 0.63, 0.75];
const CAMP_S = [0.85, 0.89, 0.93, 0.97];

function buildAnchors(): Anchor[] {
  const list: Anchor[] = [];
  const add = (el: Element | null, key: Key) => { if (el) list.push({ el, key, y: 0 }); };
  // side: paper wash behind the text column, so copy never sits on bare copper.
  const K = (s: number, dist: number, lift: number, az: number, look: number, shift: number, veil: number, side = 0): Key =>
    ({ s, dist, lift, az, look, shift, veil, side });
  add(document.querySelector(".hero"), K(0, 42, 1, 0.15, 1, 0.25, 0));
  add(document.querySelector("#company"), K(0.06, 26, 3.5, 0.4, 0.8, 0.24, 0.9));
  document.querySelectorAll("#capabilities .capability").forEach((el, i) =>
    add(el, K(CAP_S[i] ?? 0.75, 8.8 + i * 0.55, 2.8 + i * 0.25, i % 2 ? -0.3 : 0.3, 0, 0.25, 0, 1)));
  add(document.querySelector("#approach"), K(0.83, 11, 3, 0.3, 0.05, 0.26, 0.06, 1));
  document.querySelectorAll("#approach .capability").forEach((el, i) =>
    add(el, K(CAMP_S[i] ?? 0.97, 8.5, 2.6, 0.25 - i * 0.15, 0, 0.26, 0.06, 1)));
  add(document.querySelector("#collaboration"), K(0.99, 17, 4, 0.2, 0.6, 0.2, 0.9));
  add(document.querySelector("#projects"), K(1, 30, 6, 0.1, 1, 0.1, 0.95));
  // Close: stand at the foot and look back up at the summit, the whole trail lit behind you.
  add(document.querySelector(".footer"), K(1, 30, 0.8, -0.45, 1, 0.3, 0, 0.7));
  return list;
}

/* ------------------------------------------------------------------ */
/* Stage                                                               */
/* ------------------------------------------------------------------ */

let canvas: HTMLCanvasElement | null = null;
let veil: HTMLDivElement | null = null;
let side: HTMLDivElement | null = null;
function teardown() {
  side?.remove();
  root.classList.remove("sculpture-on");
  canvas?.remove();
  veil?.remove();
}

function boot() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!document.querySelector(".hero")) return;
  const nav = navigator as Navigator & { deviceMemory?: number };
  if ((nav.deviceMemory && nav.deviceMemory < 3) || (nav.hardwareConcurrency && nav.hardwareConcurrency < 3)) return;
  try {
    start();
  } catch (error) {
    console.error("[apex-summit]", error);
    teardown();
  }
}

function start() {
  canvas = document.createElement("canvas");
  canvas.className = "sculpture-gl";
  canvas.setAttribute("aria-hidden", "true");
  veil = document.createElement("div");
  veil.className = "sculpture-veil";
  veil.setAttribute("aria-hidden", "true");
  side = document.createElement("div");
  side.className = "sculpture-side";
  side.setAttribute("aria-hidden", "true");

  const desktop = window.matchMedia("(min-width: 1024px)");
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  const dprCap = () => (desktop.matches ? 1.75 : 1.5);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap()));
  renderer.setClearColor(PAPER, 1);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  scene.background = new Color(PAPER);
  const fog = new Fog(PAPER, 20, 80);
  scene.fog = fog;
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  const camera = new PerspectiveCamera(30, 1, 0.1, 200);

  /* Mountain */
  const mountainMat = new MeshPhysicalMaterial({
    vertexColors: true, metalness: 0.38, roughness: 0.48, flatShading: true, clearcoat: 0.25, clearcoatRoughness: 0.45,
  });
  const { mesh: mountain } = buildMountain(mountainMat);
  scene.add(mountain);
  const ground = new Mesh(new PlaneGeometry(200, 200), new ShadowMaterial({ color: 0x5a3a26, opacity: 0.08 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  /* Trail */
  const { curve, frameAt } = buildTrail(mountain);
  const TUBE_SEG = 900, TUBE_RAD = 6;
  const trailGeo = new TubeGeometry(curve, TUBE_SEG, 0.028, TUBE_RAD, false);
  const trail = new Mesh(trailGeo, new MeshBasicMaterial({ color: 0xf4a873, toneMapped: false }));
  scene.add(trail);
  const ghostGeo = new TubeGeometry(curve, 300, 0.018, 4, false);
  const ghost = new Mesh(ghostGeo, new MeshBasicMaterial({ color: 0xb87a55, transparent: true, opacity: 0.25 }));
  scene.add(ghost);
  const head = new Mesh(new SphereGeometry(0.08, 16, 10), new MeshBasicMaterial({ color: 0xfff0dc, toneMapped: false }));
  scene.add(head);
  const lamp = new PointLight(0xffc896, 16, 7, 1.4);
  scene.add(lamp);

  /* Landmarks */
  const m = materials();
  const builders = [aiLattice, strategyPrism, softwareModules, creativePortal, commerceLoop, brandMast];
  const landmarks: Landmark[] = builders.map((build, i) => {
    const { group, update } = build(m);
    const s = CAP_S[i];
    const { p, n } = frameAt(s);
    const holder = new Group();
    const ledge = new Mesh(new CylinderGeometry(0.95, 1.05, 0.12, 6), m.paper);
    ledge.receiveShadow = ledge.castShadow = true;
    holder.add(ledge, group);
    holder.position.copy(p).addScaledVector(n, 1.2);
    holder.position.y += 0.06;
    holder.lookAt(holder.position.clone().add(n));
    holder.scale.setScalar(1.45);
    scene.add(holder);
    return { group: holder, s, update };
  });

  /* Base camp: four markers for Discover, Define, Develop, Evolve */
  const camp = CAMP_S.map((s, i) => {
    const { p, n } = frameAt(s);
    const marker = new Group();
    const pole = new Mesh(new CylinderGeometry(0.035, 0.05, 0.9, 6), m.steel);
    pole.position.y = 0.45;
    pole.castShadow = true;
    const cap = new Mesh(new SphereGeometry(0.09, 14, 10), m.light.clone());
    cap.position.y = 0.95;
    marker.add(pole, cap);
    marker.position.copy(p).addScaledVector(n, 0.45 + (i % 2) * 0.25);
    scene.add(marker);
    return { s, cap };
  });

  /* Light */
  const sun = new DirectionalLight(0xfff1e2, 3.1);
  sun.position.set(14, 22, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(desktop.matches ? 2048 : 1024, desktop.matches ? 2048 : 1024);
  const sc = sun.shadow.camera;
  sc.left = sc.bottom = -15; sc.right = sc.top = 15; sc.near = 1; sc.far = 60;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  const rim = new DirectionalLight(0xffd7b5, 1.1);
  rim.position.set(-12, 9, -14);
  scene.add(rim);

  /* Mount */
  document.body.prepend(side);
  document.body.prepend(veil);
  document.body.prepend(canvas);

  const anchors = buildAnchors();
  const measure = () => {
    const vh = window.innerHeight;
    anchors.forEach((a, i) => { a.y = i === 0 ? 0 : a.el.getBoundingClientRect().top + window.scrollY - vh * 0.42; });
  };
  const resize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap()));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    measure();
  };
  window.addEventListener("resize", resize);
  new ResizeObserver(measure).observe(document.body);
  document.fonts?.ready.then(measure);
  resize();

  /* Input */
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  if (window.matchMedia("(pointer: fine)").matches)
    window.addEventListener("pointermove", (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  const hover = landmarks.map(() => ({ target: 0, value: 0 }));
  document.querySelectorAll("#capabilities .capability").forEach((el, i) => {
    if (!hover[i]) return;
    el.addEventListener("pointerenter", () => { hover[i].target = 1; });
    el.addEventListener("pointerleave", () => { hover[i].target = 0; });
  });

  /* State */
  const tgt: Key = { ...anchors[0].key };
  const cur: Key = { ...anchors[0].key, dist: anchors[0].key.dist + 10, lift: anchors[0].key.lift + 6 };
  const keys = Object.keys(tgt) as (keyof Key)[];
  const tmpTarget = new Vector3(), centre = new Vector3(0, H * 0.46, 0), camDir = new Vector3(), up = new Vector3(0, 1, 0);
  const t0 = performance.now();
  let last = t0, shown = false, vlow = 0;

  let lower = 0; // vertical framing (small screens): pushes the mountain below the copy
  const sample = (y: number) => {
    lower = 0;
    let i = 0;
    while (i < anchors.length - 1 && y >= anchors[i + 1].y) i++;
    const a = anchors[i], b = anchors[Math.min(i + 1, anchors.length - 1)];
    const t = a === b ? 0 : smooth(0.1, 0.9, (y - a.y) / Math.max(1, b.y - a.y));
    keys.forEach((k) => { tgt[k] = mix(a.key[k], b.key[k], t); });
    if (!desktop.matches) {
      const near = t < 0.5 ? a.el : b.el;
      const hero = near.classList.contains("hero");
      const quiet = hero ? 0.08 : near.classList.contains("footer") ? 0.5 : 0.78;
      tgt.shift = hero ? 0.14 : 0.05;
      tgt.dist *= hero ? 1.25 : 1.4;
      lower = hero ? 0.3 : 0.12;
      tgt.veil = Math.max(tgt.veil, quiet);
    }
  };

  const frame = () => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (document.hidden) return;
    const time = (now - t0) / 1000;

    sample(window.scrollY);
    const damp = 1 - Math.exp(-dt * 2.8);
    keys.forEach((k) => { cur[k] += (tgt[k] - cur[k]) * damp; });
    const pd = 1 - Math.exp(-dt * 2.4);
    pointer.sx += (pointer.x - pointer.sx) * pd;
    pointer.sy += (pointer.y - pointer.sy) * pd;

    // Camera rides beside the trail; it circles the summit as the trail spirals down.
    const s = clamp01(cur.s);
    const { p, n } = frameAt(s);
    camDir.copy(n).applyAxisAngle(up, cur.az + pointer.sx * 0.08);
    camera.position.copy(p).addScaledVector(camDir, cur.dist).addScaledVector(up, cur.lift - pointer.sy * 0.4);
    camera.position.y = Math.max(0.5, camera.position.y);
    tmpTarget.copy(p).addScaledVector(n, 0.8).lerp(centre, cur.look);
    camera.lookAt(tmpTarget);
    const w = window.innerWidth, h = window.innerHeight;
    vlow += (lower - vlow) * damp;
    camera.setViewOffset(w, h, -cur.shift * w, -vlow * h, w, h);
    fog.near = cur.dist * 0.9;
    fog.far = cur.dist * 3.4 + 12;

    // Trail drawn to where the visitor has reached; its head carries a warm lamp.
    const reach = clamp01(s + 0.012);
    trailGeo.setDrawRange(0, Math.floor(reach * TUBE_SEG) * TUBE_RAD * 6);
    const hp = curve.getPointAt(reach);
    head.position.copy(hp);
    head.scale.setScalar(1 + 0.2 * Math.sin(time * 3));
    lamp.position.copy(hp).addScaledVector(up, 0.6);

    landmarks.forEach((l, i) => {
      hover[i].value += (hover[i].target - hover[i].value) * (1 - Math.exp(-dt * 5));
      const near = 1 - smooth(0.015, 0.075, Math.abs(s - l.s));
      l.update(time, clamp01(Math.max(near, hover[i].value)));
    });
    camp.forEach((c) => {
      const lit = smooth(c.s - 0.02, c.s + 0.005, s);
      (c.cap.material as MeshBasicMaterial).opacity = 0.25 + lit * 0.75;
      c.cap.scale.setScalar(1 + lit * 0.35 * (0.8 + 0.2 * Math.sin(time * 3)));
    });

    veil!.style.opacity = cur.veil.toFixed(3);
    side!.style.opacity = (desktop.matches ? cur.side : 0).toFixed(3);
    renderer.render(scene, camera);

    if (!shown) {
      shown = true;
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
  });

}

boot();
