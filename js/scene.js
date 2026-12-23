// 3D sahna: Rishton piyolasi, choynak, choy barglari va belgilar
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { SVGLoader } from '../vendor/SVGLoader.js';
import { SYMBOLS, byId } from './symbols.js';

const COBALT = '#1c3fae', NAVY = '#12296f', TURQ = '#2f9fc0', RED = '#c4472e', GLAZE = '#f6f3ea', GOLD = 0xe09a14;
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function tex(w, h, draw, rx = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = rx; t.anisotropy = 8;
  return t;
}
function petal(g, x, y, a, len, wid, fill) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = fill;
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * .3, -wid, len * .8, -wid * .8, len, 0); g.bezierCurveTo(len * .8, wid * .8, len * .3, wid, 0, 0); g.fill(); g.restore();
}
function flower(g, x, y, r, n, col, mid, core) {
  for (let i = 0; i < n; i++) petal(g, x, y, i * 2 * Math.PI / n, r, r * .36, col);
  for (let i = 0; i < n; i++) petal(g, x, y, i * 2 * Math.PI / n, r * .62, r * .15, mid);
  g.fillStyle = core; g.beginPath(); g.arc(x, y, r * .2, 0, 7); g.fill();
}
// Tashqi naqsh (bitta bo'lak 8 marta takrorlanadi)
const outerTex = () => tex(512, 768, (g, w, h) => {
  g.fillStyle = GLAZE; g.fillRect(0, 0, w, h);
  g.fillStyle = COBALT; g.fillRect(0, 0, w, 26); g.fillRect(0, 118, w, 12);
  for (let i = 0; i < 8; i++) { const x = 32 + i * 64; flower(g, x, 72, 30, 6, COBALT, '#9cc4ee', RED); g.fillStyle = TURQ; g.beginPath(); g.arc(x + 32, 72, 7, 0, 7); g.arc(x - 32, 72, 7, 0, 7); g.fill(); }
  g.lineCap = 'round';
  const vine = (sx) => {
    g.strokeStyle = COBALT; g.lineWidth = 11;
    g.beginPath(); g.moveTo(256, 640); g.bezierCurveTo(256 + sx * 210, 600, 256 + sx * 250, 420, 256 + sx * 190, 330); g.bezierCurveTo(256 + sx * 150, 250, 256 + sx * 60, 210, 256 + sx * 110, 160); g.stroke();
    [[200, 520, .6], [222, 420, -1.2], [190, 330, -.4], [118, 235, -2.4], [150, 590, 1.2], [212, 470, 2.6], [165, 285, 2.4]].forEach(([dx, y, a], i) =>
      petal(g, 256 + sx * dx, y, sx > 0 ? a : Math.PI - a, 66, 20, i % 3 === 1 ? TURQ : i % 3 ? COBALT : NAVY));
  };
  vine(1); vine(-1);
  flower(g, 256, 370, 122, 8, COBALT, '#a9cdf2', RED); g.strokeStyle = GLAZE; g.lineWidth = 5; g.beginPath(); g.arc(256, 370, 33, 0, 7); g.stroke();
  flower(g, 0, 560, 66, 6, RED, '#f2b49c', NAVY); flower(g, 512, 560, 66, 6, RED, '#f2b49c', NAVY);
  flower(g, 0, 225, 54, 6, RED, '#f2b49c', NAVY); flower(g, 512, 225, 54, 6, RED, '#f2b49c', NAVY);
  flower(g, 256, 555, 48, 6, TURQ, '#d6f0f4', RED);
  g.fillStyle = COBALT; g.fillRect(0, 660, w, 12);
  for (let i = 0; i < 8; i++) petal(g, 32 + i * 64, 768, -Math.PI / 2, 92, 30, i % 2 ? TURQ : COBALT);
}, 8);
const innerTex = () => tex(512, 512, (g, w) => {
  g.fillStyle = GLAZE; g.fillRect(0, 0, w, 512);
  g.fillStyle = COBALT; g.fillRect(0, 0, w, 20); g.fillRect(0, 196, w, 10); g.fillRect(0, 216, w, 4);
  g.strokeStyle = COBALT; g.lineWidth = 9; g.beginPath();
  for (let x = 0; x <= w; x += 8) g.lineTo(x, 108 + 42 * Math.sin(x / w * Math.PI * 4)); g.stroke();
  for (let i = 0; i < 4; i++) {
    const x = 64 + i * 128, up = i % 2 ? -1 : 1;
    flower(g, x, 108 - up * 24, 46, 6, COBALT, '#a9cdf2', RED);
    petal(g, x + 26, 108 + up * 52, -.5 * up, 62, 19, NAVY); petal(g, x - 26, 108 + up * 52, Math.PI + .5 * up, 62, 19, TURQ);
    petal(g, x + 64, 108, up * 1.2, 50, 16, COBALT); petal(g, x + 64, 108, up * 1.2 + Math.PI, 50, 16, COBALT);
  }
}, 5);
const clothTex = () => tex(1024, 1024, (g, w) => {
  g.fillStyle = '#7d1420'; g.fillRect(0, 0, w, w);
  g.fillStyle = '#16264f'; g.fillRect(0, 0, w, 96); g.fillRect(0, w - 96, w, 96); g.fillRect(0, 0, 96, w); g.fillRect(w - 96, 0, 96, w);
  const f = (x, y, s) => { flower(g, x, y, s, 8, '#e9d9b4', '#c1303a', '#e6a83a'); g.strokeStyle = '#e9d9b4'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, s * 1.25, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) petal(g, x + s * 1.3 * Math.cos(i * .785 + .39), y + s * 1.3 * Math.sin(i * .785 + .39), i * .785 + .39, s * .5, s * .16, i % 2 ? '#2f8d95' : '#e6a83a'); };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) f(208 + i * 203, 208 + j * 203, 52);
  for (let i = 0; i < 16; i++) { const p = 32 + i * 64; for (const q of [48, w - 48]) { flower(g, p, q, 26, 6, '#d8453d', '#f1dcae', '#e6a83a'); flower(g, q, p, 26, 6, '#d8453d', '#f1dcae', '#e6a83a'); } }
});
const woodTex = () => tex(1024, 1024, (g, w) => {
  g.fillStyle = '#1d110b'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${Math.random() < .5 ? '10,5,3' : '92,58,36'},${rnd(.22, .04)})`; g.lineWidth = rnd(3, .5); const y = rnd(w), x = rnd(w); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 100, y + rnd(6, -6), x + 260, y + rnd(6, -6), x + rnd(600, 200), y); g.stroke(); }
  for (let i = 1; i < 5; i++) { g.fillStyle = '#0d0705'; g.fillRect(0, i * 205, w, 6); }
});
const teaTex = () => tex(768, 768, (g, w) => {
  const c = w / 2, r = g.createRadialGradient(c, c, 0, c, c, c);
  r.addColorStop(0, '#2c0f04'); r.addColorStop(.55, '#4a1c06'); r.addColorStop(.86, '#8a3f0d'); r.addColorStop(1, '#c9761f');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 90; i++) { const a = rnd(6.28), q = rnd(c * .95, 20); g.strokeStyle = `rgba(${Math.random() < .5 ? '230,140,50' : '20,6,2'},${rnd(.14, .03)})`; g.lineWidth = rnd(14, 2); g.beginPath(); g.arc(c, c, q, a, a + rnd(1.4, .3)); g.stroke(); }
});
const soft = (stops) => tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([p, c]) => r.addColorStop(p, c)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });

const spline = (pts, n) => new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getSpacedPoints(n);
const OUT = spline([[.5, .1], [.72, .16], [.98, .38], [1.15, .7], [1.24, 1], [1.31, 1.2]], 40);
const INN = spline([[.02, .17], [.55, .2], [.92, .42], [1.09, .72], [1.18, 1], [1.26, 1.2]], 40);
const innerR = y => { for (let i = 1; i < INN.length; i++) if (INN[i].y >= y) { const a = INN[i - 1], b = INN[i]; return lerp(a.x, b.x, (y - a.y) / (b.y - a.y || 1)); } return 1.2; };

// SVG qismlardan 3D shakl
export function symbolMesh(sym, gold) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg">${sym.parts.map(p => `<path fill-rule="evenodd" d="${p[0]}"/>`).join('')}</svg>`;
  const g = new THREE.Group(), data = new SVGLoader().parse(svg);
  data.paths.forEach((path, i) => {
    const [, color, z, depth] = sym.parts[i];
    const geo = new THREE.ExtrudeGeometry(SVGLoader.createShapes(path), { depth, bevelEnabled: true, bevelThickness: 2, bevelSize: 1.2, bevelSegments: 4, curveSegments: 24 });
    geo.translate(-50, -50, z); geo.scale(.01, -.01, .01);
    const idx = geo.index, n = geo.attributes.position.count; // y teskari bo'lgani uchun uchburchak tartibini almashtiramiz
    if (idx) { for (let k = 0; k < idx.count; k += 3) { const a = idx.getX(k); idx.setX(k, idx.getX(k + 2)); idx.setX(k + 2, a); } }
    else for (const at of Object.values(geo.attributes)) { const s = at.itemSize, A = at.array; for (let k = 0; k < n; k += 3) for (let q = 0; q < s; q++) { const a = k * s + q, b = (k + 2) * s + q, t = A[a]; A[a] = A[b]; A[b] = t; } }
    geo.computeVertexNormals();
    const metal = gold || ['#f2b632', '#ffc93a', '#f7bd2f', '#f8c840', '#ffe48a'].includes(color);
    g.add(new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: gold ? GOLD : color, metalness: metal ? .75 : .05, roughness: metal ? .28 : .35, clearcoat: metal ? 0 : .7, emissive: metal ? 0x4a2600 : 0, emissiveIntensity: .4 })));
  });
  const holder = new THREE.Group(); g.rotation.z = sym.rot * Math.PI / 180; holder.add(g); return holder;
}
// Barglar joylashadigan nuqtalar
const sampleCache = {};
function samples(sym, n) {
  if (sampleCache[sym.id]) return sampleCache[sym.id];
  const S = 140, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true });
  g.translate(S / 2, S / 2); g.rotate(-sym.rot * Math.PI / 180); g.scale(1.2, 1.2); g.translate(-50, -50);
  sym.parts.forEach(p => g.fill(new Path2D(p[0]), 'evenodd'));
  const d = g.getImageData(0, 0, S, S).data, inside = (x, y) => d[((y | 0) * S + (x | 0)) * 4 + 3] > 120, out = [];
  while (out.length < n) {
    let best, bd = -1;
    for (let k = 0; k < 7;) { const x = rnd(S), y = rnd(S); if (!inside(x, y)) continue; k++; let m = 1e9; for (const o of out) m = Math.min(m, (o[0] - x) ** 2 + (o[1] - y) ** 2); if (m > bd) { bd = m; best = [x, y]; } }
    out.push(best);
  }
  return sampleCache[sym.id] = out.map(([x, y]) => new THREE.Vector3((x - S / 2) / 120, -(y - S / 2) / 120, .15 + rnd(.035)));
}

const VIEWS = {
  home: { W: 4.0, el: 25, y: .5, cloth: 1, two: 0 }, pour: { W: 4.3, el: 30, y: .58, cloth: 1, two: 0 },
  stir: { W: 3.0, el: 66, y: .57, cloth: 0, two: 0 }, symbol: { W: 3.0, el: 62, y: .52, cloth: 0, two: 0 },
  friends: { W: 5.9, el: 28, y: .5, cloth: 1, two: 1 }, catch: { W: 2.9, el: 74, y: .57, cloth: 0, two: 0 }, guess: { W: 2.95, el: 64, y: .52, cloth: 0, two: 0 },
};
const N = 360, FLOAT = 46, LEVEL = .76;

export class Scene {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .92;
    this.pr = Math.min(2, devicePixelRatio || 1);
    const s = this.s = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .38; pm.dispose();
    this.cam = new THREE.PerspectiveCamera(32, .5, .1, 60);
    const key = new THREE.DirectionalLight(0xffd9a3, 2.3); key.position.set(-3, 6, 4); s.add(key);
    const rim = new THREE.DirectionalLight(0x6f9dff, 1.5); rim.position.set(4, 3, -5); s.add(rim);
    this.glow = new THREE.PointLight(0xffb84a, 0, 6); this.glow.position.set(0, 1.9, .6); s.add(this.glow);

    this.outer = outerTex(); this.inner = innerTex(); this.teaMap = teaTex();
    this.bowl = this.makeBowl(); s.add(this.bowl.g);
    this.bowl2 = this.makeBowl(); this.bowl2.g.visible = false; s.add(this.bowl2.g);
    this.makeTable(); this.makePot(); this.makeLeaves(); this.makeFx();
    this.heart = symbolMesh({ rot: 0, parts: [['M50 92C10 62 4 36 14 22C26 6 44 12 50 28C56 12 74 6 86 22C96 36 90 62 50 92Z', '#ef3f5f', -8, 16]] });
    this.heart.visible = false; s.add(this.heart);

    this.v = { ...VIEWS.home }; this.to = VIEWS.home; this.level = LEVEL; this.omega = 0; this.spin = 0; this.gather = 0; this.gFrom = 0; this.gTo = 0; this.gT = 1; this.gDur = 1; this.gold = 0; this.t = 0; this.tweens = [];
    this.symGroup = new THREE.Group(); s.add(this.symGroup);
    this.slow = 0; this.last = 0; this.on = false;
    new ResizeObserver(() => this.size()).observe(canvas); this.size();
  }
  size() { const w = this.canvas.clientWidth || 360, h = this.canvas.clientHeight || 700; this.w = w; this.h = h; this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; }
  makeBowl() {
    const g = new THREE.Group(), gl = { metalness: 0, roughness: .22, clearcoat: 1, clearcoatRoughness: .08 };
    const outer = new THREE.Mesh(new THREE.LatheGeometry(OUT, 96), new THREE.MeshPhysicalMaterial({ map: this.outer, ...gl }));
    const inner = new THREE.Mesh(new THREE.LatheGeometry(INN, 96), new THREE.MeshPhysicalMaterial({ map: this.inner, side: THREE.BackSide, ...gl }));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.285, .026, 10, 96), new THREE.MeshPhysicalMaterial({ color: COBALT, ...gl })); rim.rotation.x = Math.PI / 2; rim.position.y = 1.2;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(.5, .54, .12, 64), new THREE.MeshPhysicalMaterial({ color: COBALT, ...gl })); foot.position.y = .06;
    const tg = new THREE.RingGeometry(.001, 1, 64, 12); tg.rotateX(-Math.PI / 2);
    const tea = new THREE.Mesh(tg, new THREE.MeshPhysicalMaterial({ map: this.teaMap, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .8 }));
    tea.position.y = LEVEL; tea.scale.setScalar(innerR(LEVEL)); tea.scale.y = 1;
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: soft([[0, 'rgba(0,0,0,.85)'], [.4, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .012; sh.renderOrder = 1;
    g.add(outer, inner, rim, foot, tea, sh); return { g, tea };
  }
  makeTable() {
    const geo = new THREE.PlaneGeometry(5.6, 4.2, 90, 70); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), ox = Math.max(0, Math.abs(x) - 1.95), oz = Math.max(0, Math.abs(z) - 1.45), o = Math.max(ox, oz);
      p.setY(i, -o * 1.05 - .02 + (Math.sin(x * 3.1 + z * 1.4) + Math.sin(z * 4.3 - x)) * .012 * Math.min(1, Math.hypot(x, z) / 1.6) + Math.sin((ox > oz ? z : x) * 9) * .05 * Math.min(1, o * 3));
      p.setX(i, Math.sign(x) * (Math.min(Math.abs(x), 1.95) + ox * .35)); p.setZ(i, Math.sign(z) * (Math.min(Math.abs(z), 1.45) + oz * .3));
    }
    geo.computeVertexNormals();
    this.cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: clothTex(), roughness: .92, transparent: true, side: THREE.DoubleSide, envMapIntensity: .5 })); this.cloth.rotation.y = .16; this.s.add(this.cloth);
    this.wood = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: woodTex(), roughness: .7, transparent: true, opacity: 0, envMapIntensity: .4 })); this.wood.rotation.x = -Math.PI / 2; this.wood.position.y = -.03; this.s.add(this.wood);
  }
  makePot() {
    const g = this.pot = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ map: this.outer, roughness: .22, clearcoat: 1 }), blue = new THREE.MeshPhysicalMaterial({ color: COBALT, roughness: .2, clearcoat: 1 });
    g.add(new THREE.Mesh(new THREE.LatheGeometry(spline([[.34, -.5], [.6, -.36], [.7, 0], [.58, .32], [.3, .46]], 30), 64), m));
    const lid = new THREE.Mesh(new THREE.SphereGeometry(.31, 32, 12, 0, 7, 0, 1.5), blue); lid.position.y = .43; lid.scale.y = .5; const knob = new THREE.Mesh(new THREE.SphereGeometry(.08, 20, 14), new THREE.MeshStandardMaterial({ color: GOLD, metalness: .8, roughness: .3 })); knob.position.y = .63;
    const spout = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.5, -.18], [.82, -.02], [.95, .26], [1.14, .44]].map(p => new THREE.Vector3(...p, 0))), 24, .085, 14), blue);
    const han = new THREE.Mesh(new THREE.TorusGeometry(.34, .055, 12, 40, Math.PI * 1.15), blue); han.position.set(-.62, .02, 0); han.rotation.z = Math.PI * .42;
    g.add(lid, knob, spout, han); g.scale.setScalar(.85); g.visible = false; this.s.add(g);
    this.stream = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, 1, 14), new THREE.MeshPhysicalMaterial({ color: 0xb35a14, roughness: .1, transparent: true, opacity: .9, emissive: 0x5a2400 })); this.stream.visible = false; this.s.add(this.stream);
  }
  makeLeaves() {
    const geo = new THREE.PlaneGeometry(1, 1, 8, 2), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = x + .5; p.setXYZ(i, x, y * .46 * Math.sin(Math.PI * clamp(u, .02, .98)) ** .8, Math.abs(y) * .16 + .12 * x * x); }
    geo.computeVertexNormals();
    this.leafMat = new THREE.MeshStandardMaterial({ roughness: .45, side: THREE.DoubleSide, metalness: .1 });
    const L = this.leaves = new THREE.InstancedMesh(geo, this.leafMat, N); L.frustumCulled = false; this.s.add(L);
    this.lf = Array.from({ length: N }, (_, i) => { const r = Math.sqrt(rnd(.86)), a = rnd(6.28); return { r, a, rot: rnd(6.28), size: i < FLOAT ? rnd(.19, .11) : rnd(.13, .09), sp: rnd(1.2, .8), d: rnd(.35), g: new THREE.Color().setHSL(rnd(.29, .2), rnd(.8, .6), rnd(.2, .09)), tilt: rnd(.5, -.5) }; });
    // "Barg tutish" uchun katta barglar
    this.tg = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x7fae35, roughness: .4, side: THREE.DoubleSide })); m.visible = false; this.s.add(m); return { m, life: 0 }; });
  }
  makeFx() {
    const st = soft([[0, 'rgba(255,255,255,.55)'], [.5, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']]);
    this.steam = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false })); m.userData = { p: i / 12, x: rnd(.5, -.5), z: rnd(.3, -.3) }; m.renderOrder = 5; this.s.add(m); return m; });
    const spark = this.spark = soft([[0, 'rgba(255,240,190,1)'], [.25, 'rgba(255,196,80,.8)'], [1, 'rgba(255,170,40,0)']]);
    const n = 70, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([rnd(3, -3), rnd(4, .2), rnd(1.5, -3)], i * 3);
    this.dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ map: spark, size: .07, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .7 })); this.s.add(this.dust);
    const b = 160; this.bp = Array.from({ length: b }, () => ({ v: new THREE.Vector3(), p: new THREE.Vector3(0, -9, 0), l: 0 }));
    this.burst = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(b * 3).fill(-9), 3)), new THREE.PointsMaterial({ map: spark, size: .16, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.burst.frustumCulled = false; this.s.add(this.burst);
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex(512, 512, g => { g.translate(256, 256); const r = g.createRadialGradient(0, 0, 0, 0, 0, 256); r.addColorStop(0, 'rgba(255,205,100,.9)'); r.addColorStop(.35, 'rgba(255,170,60,.35)'); r.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = r; g.fillRect(-256, -256, 512, 512); g.fillStyle = r; for (let i = 0; i < 36; i++) { g.rotate(Math.PI / 18); g.beginPath(); g.moveTo(0, -4); g.lineTo(rnd(256, 170), 0); g.lineTo(0, 4); g.fill(); } }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); this.halo.scale.setScalar(6.4); this.halo.position.set(0, .03, 0); this.halo.rotation.x = -Math.PI / 2; this.halo.renderOrder = 2; this.s.add(this.halo);
  }
  // Mushak: har otishda 90 ta rangli uchqun
  fire(x = rnd(1.1, -1.1), y = rnd(2.5, 1.7)) {
    if (!this.fw) { const n = 540; this.fp = Array.from({ length: n }, () => ({ v: new THREE.Vector3(), p: new THREE.Vector3(0, -9, 0), l: 0, c: new THREE.Color() })); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-9), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.fw = new THREE.Points(g, new THREE.PointsMaterial({ map: this.spark, size: .34, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.fw.frustumCulled = false; this.s.add(this.fw); this.fi = 0; }
    const hue = Math.random(), z = -2.6; for (let i = 0; i < 90; i++) { const o = this.fp[this.fi = (this.fi + 1) % this.fp.length], a = rnd(6.283), u = rnd(1, -1), q = Math.sqrt(1 - u * u), s = rnd(1.75, 1.35); o.p.set(x, y, z); o.v.set(Math.cos(a) * q * s, u * s, Math.sin(a) * q * s); o.l = rnd(1, .75); o.c.setHSL((hue + rnd(.07)) % 1, .95, .66); }
  }
  // ---- boshqaruv ----
  tween(dur, fn, delay = 0) { return new Promise(done => this.tweens.push({ t: -delay, dur, fn, done })); }
  view(name) { this.name = name; this.to = VIEWS[name]; this.start(); }
  jump(name) { this.view(name); this.v = { ...VIEWS[name] }; }
  start() { if (this.on) return; this.on = true; this.last = performance.now(); this.r.setAnimationLoop(t => this.frame(t)); }
  stop() { this.on = false; this.r.setAnimationLoop(null); }
  setSymbol(id) {
    this.sym = byId[id]; this.pts = samples(this.sym, N);
    this.symGroup.clear(); this.core = symbolMesh(this.sym, true); this.core.scale.setScalar(.001); this.symGroup.add(this.core);
  }
  gatherTo(v, dur) { this.gFrom = this.gather; this.gTo = v; this.gT = 0; this.gDur = dur; }
  scatter(dur = .8) { this.gatherTo(0, dur); this.goldTo = 0; }
  async pour() {
    this.view('pour'); this.scatter(.3); this.pot.visible = true; const A = [-2.9, 3.3], B = [-1, 2.5];
    const place = (k, tilt) => { this.pot.position.set(lerp(A[0], B[0], k), lerp(A[1], B[1], k), 0); this.pot.rotation.z = -tilt; };
    place(0, 0);
    await this.tween(.8, t => { place(ease(t), 0); this.level = lerp(LEVEL, .42, ease(t)); });
    await this.tween(.45, t => place(1, ease(t) * .72));
    this.stream.visible = true; this.omega = .8;
    await this.tween(1.7, t => { this.level = lerp(.42, LEVEL, t); const p = new THREE.Vector3(1.16, .43, 0); this.pot.localToWorld(p); const top = p.y, h = (top - this.level) * Math.min(1, t * 8); this.stream.scale.y = h; this.stream.position.set(p.x + .015, top - h / 2, 0); });
    this.stream.visible = false; this.omega = 1.4;
    await this.tween(.4, t => place(1, (1 - ease(t)) * .72));
    this.tween(.7, t => place(1 - ease(t), 0)).then(() => this.pot.visible = false);
  }
  stir(d) { this.omega = clamp(this.omega + d * 1.3, -7, 7); }
  reveal() { this.view('symbol'); this.gatherTo(1, 1.9); this.goldTo = 1; return this.tween(2.5, () => { }).then(() => this.boom(this.sym.nodir ? 160 : 70)); }
  boom(n, at) { for (let i = 0; i < n; i++) { const b = this.bp[(this.bi = ((this.bi || 0) + 1) % this.bp.length)]; b.p.copy(at || new THREE.Vector3(0, 1.2, 0)); b.v.set(rnd(1, -1), rnd(1.2, .1), rnd(1, -1)).multiplyScalar(at ? 1.1 : 2.4); b.l = rnd(1, .5); } }
  center() { return [this.w / 2, this.h * this.to.y]; }
  // ---- barg tutish ----
  targets(on) { this.catching = on; this.tg.forEach(o => { o.m.visible = on; if (on) this.spawn(o); }); }
  spawn(o) { o.a = rnd(6.28); o.r = rnd(.86, .12); o.w = rnd(.7, .25) * (Math.random() < .5 ? -1 : 1); o.life = 0; o.max = rnd(3.4, 1.8); o.gold = Math.random() < .13; o.rot = rnd(6.28); o.m.material.color.set(o.gold ? 0xf0a010 : 0x4f8412); o.m.material.metalness = o.gold ? .6 : 0; }
  hit(x, y) {
    let best, bd = 46 * 46; const p = new THREE.Vector3();
    for (const o of this.tg) { if (o.life < .12) continue; p.copy(o.m.position).project(this.cam); const d = ((p.x + 1) / 2 * this.w - x) ** 2 + ((1 - p.y) / 2 * this.h - y) ** 2; if (d < bd) { bd = d; best = o; } }
    if (!best) return 0; const v = best.gold ? 3 : 1; this.boom(best.gold ? 26 : 9, best.m.position); this.spawn(best); return v;
  }
  snapshot(size = 720) { this.step(0); const c = document.createElement('canvas'); c.width = c.height = size; const S = this.canvas, k = S.width / this.w, w = this.w * k, cy = this.h * this.v.y * k; c.getContext('2d').drawImage(S, 0, cy - w / 2, w, w, 0, 0, size, size); return c; }
  // ---- kadr ----
  frame(now) {
    const dt = Math.min(.05, (now - this.last) / 1000), raw = now - this.last; this.last = now; this.step(dt);
    if (raw > 34 && raw < 400) this.slow++; else this.slow = Math.max(0, this.slow - 1); // sekin telefon: yengil rejim
    if (this.slow > 50 && this.pr > 1) { this.pr = this.pr > 1.5 ? 1.4 : 1; this.slow = 0; this.dust.visible = false; this.size(); }
  }
  step(dt) {
    this.t += dt; const T = this.t, k = 1 - Math.exp(-dt * 3.6), v = this.v, to = this.to;
    for (const n in to) v[n] = lerp(v[n], to[n], k);
    for (const w of [...this.tweens]) { w.t += dt; if (w.t < 0) continue; const q = clamp(w.t / w.dur); w.fn(q); if (q >= 1) { this.tweens.splice(this.tweens.indexOf(w), 1); w.done(); } }
    const c = this.cam, el = v.el * Math.PI / 180, d = v.W / (2 * Math.tan(c.fov * Math.PI / 360) * Math.min(c.aspect, .62));
    const sway = Math.sin(T * .35) * .05 * v.cloth; c.position.set(Math.sin(sway) * d, .75 + Math.sin(el) * d, Math.cos(el) * d); c.lookAt(0, .75, 0);
    c.setViewOffset(this.w, this.h, 0, (.5 - v.y) * this.h, this.w, this.h);
    this.cloth.material.opacity = v.cloth; this.cloth.visible = v.cloth > .02; this.wood.material.opacity = 1 - v.cloth; this.wood.visible = v.cloth < .98;
    // piyolalar
    const two = v.two; this.bowl.g.position.x = -1.4 * two; this.bowl2.g.visible = two > .03; this.bowl2.g.position.x = lerp(4, 1.4, two); this.bowl.g.rotation.y = Math.sin(T * .3) * .12 * v.cloth; this.bowl2.g.rotation.y = .3 - Math.sin(T * .3) * .12;
    this.heart.visible = two > .5; if (this.heart.visible) { const b = 1 + Math.max(0, Math.sin(T * 5)) * .09; this.heart.scale.setScalar(1.05 * b * (two - .5) * 2); this.heart.position.set(0, .85, 1.1); this.heart.rotation.y = Math.sin(T * 1.2) * .5; }
    // choy
    this.omega *= Math.exp(-dt * .75); this.spin += this.omega * dt; const tea = this.bowl.tea, R = innerR(this.level);
    tea.position.y = this.level; tea.scale.set(R, 1, R); tea.rotation.y = -this.spin * .9; this.R = R;
    const P = tea.geometry.attributes.position, dip = Math.min(.16, Math.abs(this.omega) * .028);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r2 = x * x + z * z; P.setY(i, -dip * Math.exp(-r2 * 5) + dip * .25 * r2 + .004 * Math.sin(r2 * 26 - T * 4)); } P.needsUpdate = true; if (dt) tea.geometry.computeVertexNormals();
    // barglar
    if (this.gT < 1) { this.gT = Math.min(1, this.gT + dt / this.gDur); this.gather = lerp(this.gFrom, this.gTo, this.gT); }
    this.gold = lerp(this.gold, this.goldTo || 0, 1 - Math.exp(-dt * 2)); const G = this.gather, S = 1.62, sg = this.symGroup;
    sg.position.set(0, 1.12, .06); sg.quaternion.copy(c.quaternion); sg.rotateY(Math.sin(T * .9) * .3 * this.gold); sg.scale.setScalar(S); sg.updateMatrixWorld();
    if (this.core) { const q = clamp((G - .86) / .14) * this.gold; this.core.visible = q > .02; this.core.scale.setScalar(Math.max(.001, ease(q))); }
    const m = new THREE.Matrix4(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color(), gc = new THREE.Color(GOLD);
    this.leaves.visible = two < .5 && !this.catching;
    for (let i = 0; i < N; i++) {
      const f = this.lf[i]; f.a -= (this.omega * (1.25 - f.r * .6) + .05) * dt * f.sp; const g = this.pts ? ease(clamp((G * 1.35 - f.d) / 1)) : 0;
      a.set(Math.cos(f.a) * f.r * R, this.level + .012 - dip * Math.exp(-f.r * f.r * 5) + (i % 5) * .002, Math.sin(f.a) * f.r * R);
      eu.set(-Math.PI / 2 + f.tilt * .15, 0, -f.a * 1.1 + f.rot); q1.setFromEuler(eu);
      if (g > 0) { b.copy(this.pts[i]).applyMatrix4(sg.matrixWorld); a.lerp(b, g); a.y += Math.sin(g * Math.PI) * .35; eu.set(f.tilt, f.tilt * .8, f.rot); q2.setFromEuler(eu).premultiply(sg.quaternion); q1.slerp(q2, g); }
      const s = i < FLOAT ? lerp(f.size, .13, g) : f.size * 1.15 * g; sc.setScalar(Math.max(.0001, s));
      this.leaves.setMatrixAt(i, m.compose(a, q1, sc)); col.copy(f.g).lerp(gc, this.gold * g); if (this.gold < .5 && g > .3) col.lerp(gc.clone().setHex(0x6d9c14), .5 * g); this.leaves.setColorAt(i, col);
    }
    this.leaves.instanceMatrix.needsUpdate = true; this.leaves.instanceColor.needsUpdate = true; this.leafMat.metalness = .1 + .5 * this.gold;
    if (this.catching) for (const o of this.tg) { o.life += dt; if (o.life > o.max) this.spawn(o); o.a += o.w * dt; const s = .4 * clamp(o.life * 5) * clamp((o.max - o.life) * 5); o.m.scale.setScalar(Math.max(.001, s)); o.m.position.set(Math.cos(o.a) * o.r * R, this.level + .05, Math.sin(o.a) * o.r * R); o.m.rotation.set(-Math.PI / 2, 0, o.rot + o.a); }
    // yorug'lik va zarralar
    this.halo.material.opacity = this.gold * .85; this.halo.rotation.z = T * .06; this.glow.intensity = this.gold * 1.6;
    const sv = v.cloth * (1 - two); for (const p of this.steam) { const u = p.userData; u.p = (u.p + dt * .16) % 1; p.position.set(u.x * (.5 + u.p) + Math.sin(T + u.p * 6) * .09, .95 + u.p * 1.5, u.z); p.scale.setScalar(.25 + u.p * .75); p.material.opacity = Math.sin(u.p * Math.PI) * .42 * sv; }
    this.dust.rotation.y = T * .03; this.dust.position.y = Math.sin(T * .4) * .15;
    const bp = this.burst.geometry.attributes.position; let live = 0; this.bp.forEach((o, i) => { if (o.l > 0) { live++; o.l -= dt * .7; o.v.y -= dt * 1.3; o.p.addScaledVector(o.v, dt); if (o.l <= 0) o.p.y = -9; bp.setXYZ(i, o.p.x, o.p.y, o.p.z); } }); this.burst.visible = live > 0; bp.needsUpdate = true;
    if (this.fw) { const p = this.fw.geometry.attributes.position, k2 = this.fw.geometry.attributes.color, dr = Math.exp(-dt * 1.3); let on = 0; this.fp.forEach((o, i) => { if (o.l > 0) { on++; o.l -= dt * .55; o.v.multiplyScalar(dr); o.v.y -= dt * .45; o.p.addScaledVector(o.v, dt); if (o.l <= 0) o.p.y = -9; const f = Math.max(0, o.l) ** .45; k2.setXYZ(i, o.c.r * f, o.c.g * f, o.c.b * f); p.setXYZ(i, o.p.x, o.p.y, o.p.z); } }); this.fw.visible = on > 0; p.needsUpdate = k2.needsUpdate = true; }
    this.r.render(this.s, c);
  }
}
export { SYMBOLS };
