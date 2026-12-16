import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { playChop } from './sfx.js';
import { setupDecor3D } from './decor3d.js';
import { setupDecor, drawSnowfall, burstXmas, drawBurst, HAT_SVG, goldText, topWireY } from './christmas.js';

const W = 1080, H = 1920;
const $ = (id) => document.getElementById(id);
const stage = $('stage');
const params = new URLSearchParams(location.search);

let settings = { gifts: [], cutSeconds: 8, revealSeconds: 3, music: {}, giftIcons: {} };

// ---------------- Khung 9:16 ----------------
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
}
addEventListener('resize', fit);
fit();

// ---------------- Cảnh 3D ----------------
const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, Math.max(1, devicePixelRatio)));
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = null; // nền Giáng sinh vẽ bằng CSS phía sau
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
camera.position.set(0, 46, 31);
camera.lookAt(0, 0, 0.4);
camera.setViewOffset(W, H, 0, 215, W, H);

scene.add(new THREE.HemisphereLight(0xffffff, 0x4a6a58, 1.5));
const sun = new THREE.DirectionalLight(0xffffff, 1.9);
sun.position.set(-6, 20, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
sun.shadow.bias = -0.0008;
sun.shadow.radius = 4;
scene.add(sun);

// Mặt bàn: chỉ hiện bóng đổ, nền xanh Giáng sinh nằm phía sau
const table = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.32 }));
table.rotation.x = -Math.PI / 2;
table.position.y = -0.62;
table.receiveShadow = true;
scene.add(table);

// Thớt gỗ
function woodTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d');
  const base = g.createLinearGradient(0, 0, 1024, 1024);
  base.addColorStop(0, '#e2b57c');
  base.addColorStop(1, '#c98f55');
  g.fillStyle = base;
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) {
    g.strokeStyle = `rgba(110,60,20,${Math.random() * 0.14})`;
    g.lineWidth = 1 + Math.random() * 4;
    const y = Math.random() * 1024;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(340, y + Math.random() * 30 - 15, 680, y + Math.random() * 30 - 15, 1024, y);
    g.stroke();
  }
  // viền khắc
  const frame = (inset, w, col) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.roundRect(inset, inset, 1024 - inset * 2, 1024 - inset * 2, 40);
    g.stroke();
  };
  frame(34, 10, 'rgba(90,45,15,.45)');
  frame(44, 3, 'rgba(255,230,190,.5)');
  // hoa văn khắc hai bên
  g.strokeStyle = 'rgba(90,45,15,.38)';
  g.lineWidth = 4;
  for (const x of [58, 966]) {
    for (let k = 0; k < 4; k++) {
      const y = 290 + k * 150, d = x < 512 ? 1 : -1;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + 26 * d, y - 30, x + 30 * d, y + 30, x + 6 * d, y + 50);
      g.moveTo(x + 4 * d, y + 20);
      g.quadraticCurveTo(x + 22 * d, y + 12, x + 18 * d, y - 8);
      g.stroke();
    }
  }
  g.beginPath();
  g.moveTo(330, 975); g.lineTo(694, 975);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const board = new THREE.Mesh(new RoundedBoxGeometry(14, 0.6, 14, 4, 0.25), new THREE.MeshLambertMaterial({ map: woodTexture() }));
board.position.y = -0.3;
board.receiveShadow = true;
board.castShadow = true;
scene.add(board);

// Tuyết đọng và nhành ô rô ở 4 góc thớt
function addBoardDecor() {
  const snowMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x2a3440 });
  const leafMat = new THREE.MeshLambertMaterial({ color: 0x1f6b32 });
  const berryMat = new THREE.MeshPhongMaterial({ color: 0xd8162a, shininess: 90 });
  const leafGeo = new THREE.SphereGeometry(0.5, 12, 8);
  const berryGeo = new THREE.SphereGeometry(0.17, 14, 10);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // ụ tuyết trên góc thớt
      for (let i = 0; i < 4; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.55 + Math.random() * 0.2, 14, 10), snowMat);
        const along = i * 0.55;
        m.position.set(sx * (6.75 - (i % 2 ? along : 0)), 0.02, sz * (6.75 - (i % 2 ? 0 : along)));
        m.scale.set(1.1, 0.42, 1.1);
        m.castShadow = true;
        scene.add(m);
      }
      // nhành ô rô
      const hx = sx * 6.15, hz = sz * 6.15;
      for (let i = 0; i < 3; i++) {
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        const a = (i / 3) * Math.PI * 2 + (sx * sz > 0 ? 0.4 : 1.2);
        leaf.position.set(hx + Math.cos(a) * 0.42, 0.06, hz + Math.sin(a) * 0.42);
        leaf.scale.set(1.0, 0.16, 0.42);
        leaf.rotation.y = -a;
        leaf.castShadow = true;
        scene.add(leaf);
      }
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(berryGeo, berryMat);
        b.position.set(hx + (i - 1) * 0.2, 0.2 + (i === 1 ? 0.08 : 0), hz + (i === 1 ? -0.14 : 0.06));
        b.castShadow = true;
        scene.add(b);
      }
    }
  }
}
addBoardDecor();

// ---------------- Khối pixel ----------------
const S = 10;          // cạnh khối
const BH = 1.15;       // chiều cao khối
const cubeGeo = new THREE.BoxGeometry(1, 1, 1);
cubeGeo.translate(0, 0.5, 0);
const cubeMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

function srgbToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
const easeOutBack = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const easeIn = (t) => t * t * t;

class PixelBlock {
  constructor() {
    this.group = new THREE.Group();
    scene.add(this.group);
    this.mesh = null;
  }

  setup(N, rgba) {
    if (this.mesh) {
      this.group.remove(this.mesh);
      this.mesh.dispose();
    }
    this.N = N;
    this.p = S / N;
    const mesh = new THREE.InstancedMesh(cubeGeo, cubeMat, N * N);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * N * 3), 3);
    mesh.frustumCulled = false;
    this.mesh = mesh;
    this.group.add(mesh);

    // Bảng tổng tích luỹ để lấy màu trung bình của từng ô cắt
    const n1 = N + 1;
    this.sat = [new Float64Array(n1 * n1), new Float64Array(n1 * n1), new Float64Array(n1 * n1)];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = (y * N + x) * 4;
        const o = (y + 1) * n1 + (x + 1);
        for (let c = 0; c < 3; c++) {
          const s = this.sat[c];
          s[o] = rgba[i + c] / 255 + s[o - 1] + s[o - n1] - s[o - n1 - 1];
        }
      }
    }
    this.cuts = { x: [], z: [] }; // {pos, gap}
    this.offTarget = { x: new Float32Array(N), z: new Float32Array(N) };
    this.off = { x: new Float32Array(N), z: new Float32Array(N) };
    this.total = { x: 0, z: 0 };
    this.totalCur = { x: 0, z: 0 };
    this.bounce = { x: new Float32Array(N).fill(-9), z: new Float32Array(N).fill(-9) };
    this.cutCount = 0;
    this.recolor();
    this.dirty = true;
  }

  pixelCount() {
    return (this.cuts.x.length + 1) * (this.cuts.z.length + 1);
  }

  addCut(axis, pos, level, now) {
    const gap = Math.max(0.006, 0.14 * Math.pow(0.6, level) * (32 / Math.max(32, this.N)) ** 0.25);
    const list = this.cuts[axis];
    list.push({ pos, gap });
    list.sort((a, b) => a.pos - b.pos);
    this.cutCount++;
    // khoảng dịch của từng cột/hàng
    const t = this.offTarget[axis];
    let acc = 0, k = 0;
    for (let i = 0; i < this.N; i++) {
      while (k < list.length && list[k].pos <= i) acc += list[k++].gap;
      t[i] = acc;
    }
    this.total[axis] = acc;
    // nảy nhẹ phần vừa bị cắt
    const b = this.bounce[axis];
    const span = Math.max(1, Math.round(this.N / Math.pow(2, level + 2)));
    for (let i = Math.max(0, pos - span); i < Math.min(this.N, pos + span); i++) b[i] = now;
    this.recolor();
    this.dirty = true;
  }

  cutAll() {
    for (const axis of ['x', 'z']) {
      levelsFor(this.N).forEach((lv, l) => lv.forEach((pos) => this.addCut(axis, pos, l, -9)));
    }
    this.snap();
  }

  snap() {
    for (const a of ['x', 'z']) {
      this.off[a].set(this.offTarget[a]);
      this.totalCur[a] = this.total[a];
    }
    this.dirty = true;
  }

  recolor() {
    const N = this.N, n1 = N + 1;
    const bx = [0, ...this.cuts.x.map((c) => c.pos), N];
    const bz = [0, ...this.cuts.z.map((c) => c.pos), N];
    const arr = this.mesh.instanceColor.array;
    for (let zi = 0; zi < bz.length - 1; zi++) {
      const z0 = bz[zi], z1 = bz[zi + 1];
      for (let xi = 0; xi < bx.length - 1; xi++) {
        const x0 = bx[xi], x1 = bx[xi + 1];
        const area = (x1 - x0) * (z1 - z0);
        const col = [0, 0, 0];
        for (let c = 0; c < 3; c++) {
          const s = this.sat[c];
          const v = s[z1 * n1 + x1] - s[z0 * n1 + x1] - s[z1 * n1 + x0] + s[z0 * n1 + x0];
          col[c] = srgbToLinear(Math.min(1, Math.max(0, v / area)));
        }
        for (let z = z0; z < z1; z++) {
          for (let x = x0; x < x1; x++) {
            const o = (z * N + x) * 3;
            arr[o] = col[0]; arr[o + 1] = col[1]; arr[o + 2] = col[2];
          }
        }
      }
    }
    this.mesh.instanceColor.needsUpdate = true;
  }

  // toạ độ giữa 2 pixel (pos-1 | pos) theo trục
  lineCoord(axis, pos) {
    const N = this.N, p = this.p;
    const a = Math.max(0, pos - 1), b = Math.min(N - 1, pos);
    const ca = -S / 2 - this.totalCur[axis] / 2 + a * p + this.off[axis][a] + p / 2;
    const cb = -S / 2 - this.totalCur[axis] / 2 + b * p + this.off[axis][b] + p / 2;
    return (ca + cb) / 2;
  }

  halfSize(axis) {
    return (S + this.totalCur[axis]) / 2;
  }

  update(now, dt) {
    if (!this.mesh) return;
    const N = this.N, p = this.p;
    let moving = false;
    const k = 1 - Math.exp(-dt * 18);
    for (const a of ['x', 'z']) {
      const o = this.off[a], t = this.offTarget[a];
      for (let i = 0; i < N; i++) {
        const d = t[i] - o[i];
        if (Math.abs(d) > 1e-4) { o[i] += d * k; moving = true; } else o[i] = t[i];
      }
      const d = this.total[a] - this.totalCur[a];
      if (Math.abs(d) > 1e-4) { this.totalCur[a] += d * k; moving = true; } else this.totalCur[a] = this.total[a];
    }
    // độ nảy
    const BD = 0.28;
    const lx = new Float32Array(N), lz = new Float32Array(N);
    let bouncing = false;
    for (let i = 0; i < N; i++) {
      const tx = now - this.bounce.x[i], tz = now - this.bounce.z[i];
      if (tx >= 0 && tx < BD) { lx[i] = Math.sin((Math.PI * tx) / BD); bouncing = true; }
      if (tz >= 0 && tz < BD) { lz[i] = Math.sin((Math.PI * tz) / BD); bouncing = true; }
    }
    if (!moving && !bouncing && !this.dirty) return;
    this.dirty = bouncing; // khung kế tiếp đưa về 0
    const m = this.mesh.instanceMatrix.array;
    const ox = -S / 2 - this.totalCur.x / 2 + p / 2;
    const oz = -S / 2 - this.totalCur.z / 2 + p / 2;
    const lift = 0.35;
    for (let z = 0; z < N; z++) {
      const pz = oz + z * p + this.off.z[z];
      for (let x = 0; x < N; x++) {
        const i = (z * N + x) * 16;
        const ly = Math.max(lx[x], lz[z]) * lift;
        m[i] = p; m[i + 1] = 0; m[i + 2] = 0; m[i + 3] = 0;
        m[i + 4] = 0; m[i + 5] = BH; m[i + 6] = 0; m[i + 7] = 0;
        m[i + 8] = 0; m[i + 9] = 0; m[i + 10] = p; m[i + 11] = 0;
        m[i + 12] = ox + x * p + this.off.x[x]; m[i + 13] = ly; m[i + 14] = pz; m[i + 15] = 1;
      }
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

function levelsFor(N) {
  const levels = [];
  let intervals = [[0, N]];
  for (;;) {
    const lv = [], next = [];
    for (const [a, b] of intervals) {
      if (b - a >= 2) {
        const m = Math.floor((a + b) / 2);
        lv.push(m);
        next.push([a, m], [m, b]);
      }
    }
    if (!lv.length) break;
    levels.push(lv.sort((x, y) => x - y));
    intervals = next;
  }
  return levels;
}
function cutSequence(N) {
  const seq = [];
  levelsFor(N).forEach((lv, l) => {
    for (const pos of lv) seq.push({ axis: 'x', pos, level: l });
    for (const pos of lv) seq.push({ axis: 'z', pos, level: l });
  });
  return seq;
}

const block = new PixelBlock();

// ---------------- Con dao ----------------
function bladeTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#f1f3f5');
  gr.addColorStop(0.55, '#cfd4d8');
  gr.addColorStop(0.78, '#b9bfc4');
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 256);
  // dải mài sáng sát lưỡi (canvas lật dọc so với UV: y=0 trên canvas là sống dao)
  g.fillStyle = '#eef1f3';
  g.fillRect(0, 205, 1024, 51);
  g.fillStyle = '#8f969c';
  g.fillRect(0, 200, 1024, 5);
  // vệt bóng trắng gần chuôi
  g.fillStyle = 'rgba(255,255,255,.9)';
  g.beginPath();
  g.ellipse(150, 120, 60, 16, -0.15, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function makeKnife() {
  // Dao bếp: lưỡi rộng, sống thẳng, lưỡi cong lên tới mũi; chuôi đen có khấc tay
  const g = new THREE.Group();
  const L = 12.2, HB = 2.2;
  const sh = new THREE.Shape();
  sh.moveTo(0, 0);
  sh.lineTo(L * 0.5, 0);
  sh.bezierCurveTo(L * 0.8, 0.04, L * 0.97, HB * 0.5, L, HB);
  sh.lineTo(0, HB);
  sh.lineTo(0, 0);
  const bladeGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  bladeGeo.translate(0, 0, -0.04);
  const tex = bladeTexture();
  tex.repeat.set(1 / L, 1 / HB);
  const blade = new THREE.Mesh(bladeGeo, new THREE.MeshPhongMaterial({ map: tex, specular: 0x888888, shininess: 60 }));
  blade.castShadow = true;
  g.add(blade);
  const edgeLines = new THREE.LineSegments(new THREE.EdgesGeometry(bladeGeo, 40), new THREE.LineBasicMaterial({ color: 0x111111 }));
  g.add(edgeLines);

  // phần nối (bolster)
  const bolster = new THREE.Mesh(new RoundedBoxGeometry(0.4, HB * 0.62, 0.3, 2, 0.06), new THREE.MeshPhongMaterial({ color: 0x9aa2a9, shininess: 70 }));
  bolster.position.set(-0.18, HB * 0.69, 0);
  g.add(bolster);

  // chuôi đen có khấc tay
  const hs = new THREE.Shape();
  hs.moveTo(-0.35, HB + 0.02);
  hs.bezierCurveTo(-1.8, HB + 0.12, -3.4, HB + 0.15, -4.25, HB - 0.05);
  hs.quadraticCurveTo(-4.65, HB - 0.6, -4.15, HB - 1.2);
  hs.quadraticCurveTo(-3.75, HB - 1.45, -3.4, HB - 1.1);
  hs.quadraticCurveTo(-3.05, HB - 1.4, -2.7, HB - 1.05);
  hs.quadraticCurveTo(-2.35, HB - 1.35, -2.0, HB - 1.0);
  hs.quadraticCurveTo(-1.2, HB - 1.1, -0.35, HB - 0.75);
  hs.lineTo(-0.35, HB + 0.02);
  const handleGeo = new THREE.ExtrudeGeometry(hs, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 4, curveSegments: 16 });
  handleGeo.translate(0, 0, -0.18);
  const handle = new THREE.Mesh(handleGeo, new THREE.MeshPhongMaterial({ color: 0x151515, specular: 0x555555, shininess: 50 }));
  handle.castShadow = true;
  g.add(handle);
  scene.add(g);
  return g;
}
const knife = makeKnife();
const knifeState = { x: -4.4, y: 0.0, z: 6.4, rot: 0, sc: 0.72, tx: -4.4, ty: 0.0, tz: 6.4, trot: 0, tsc: 0.72 };
function knifeRest() {
  // nằm ở mép trước thớt, quay mặt lưỡi về phía người xem
  Object.assign(knifeState, { tx: -4.4, ty: 0, tz: block.mesh ? block.halfSize('z') + 1.1 : 6.4, trot: 0, tsc: 0.72 });
}
function updateKnife(dt, fast) {
  const k = 1 - Math.exp(-dt * (fast ? 40 : 10));
  for (const a of ['x', 'y', 'z', 'rot', 'sc']) {
    const t = knifeState['t' + a];
    knifeState[a] += (t - knifeState[a]) * (a === 'y' ? 1 - Math.exp(-dt * 60) : k);
  }
  knife.position.set(knifeState.x, knifeState.y, knifeState.z);
  knife.rotation.y = knifeState.rot;
  knife.scale.setScalar(knifeState.sc);
}

// ---------------- Ảnh ----------------
const FALLBACK_EMOJI = ['🐱', '🐶', '🦊', '🐼', '🐸', '🐵', '🐯', '🐰', '🐨', '🦁', '🐷', '🐙', '🦄', '🐧'];
function hash(s) {
  let h = 2166136261;
  for (const ch of String(s)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}
function fallbackArt(seed) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const h = hash(seed);
  const hue = h % 360;
  const grd = g.createRadialGradient(128, 110, 20, 128, 128, 190);
  grd.addColorStop(0, `hsl(${hue},85%,70%)`);
  grd.addColorStop(1, `hsl(${(hue + 40) % 360},70%,38%)`);
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  g.font = '190px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(FALLBACK_EMOJI[h % FALLBACK_EMOJI.length], 128, 140);
  return c;
}
function questionArt() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f4efe4';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#d8162a';
  g.font = '900 120px "Arial Black", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('?', 64, 70);
  return c;
}
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const im = new Image();
    const timer = setTimeout(() => reject(new Error('timeout')), 6000);
    im.onload = () => { clearTimeout(timer); resolve(im); };
    im.onerror = () => { clearTimeout(timer); reject(new Error('load')); };
    im.src = src;
  });
}
function toPixels(src, N) {
  const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height;
  let s = Math.min(w, h);
  let c = document.createElement('canvas');
  c.width = c.height = s;
  c.getContext('2d').drawImage(src, (w - s) / 2, (h - s) / 2, s, s, 0, 0, s, s);
  while (s / 2 >= N * 2) {
    const n = document.createElement('canvas');
    n.width = n.height = Math.floor(s / 2);
    const g = n.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, 0, 0, n.width, n.height);
    c = n;
    s = n.width;
  }
  const out = document.createElement('canvas');
  out.width = out.height = N;
  const g = out.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, 0, 0, N, N);
  return g.getImageData(0, 0, N, N).data;
}
async function pixelsForTurn(turn) {
  let src;
  if (turn.avatar) {
    try { src = await loadImage(turn.avatar); } catch {}
  }
  if (!src) src = fallbackArt(turn.uniqueId || turn.nickname);
  return toPixels(src, turn.resolution);
}

// ---------------- Giao diện ----------------
// ---------------- Ngôn ngữ màn hình game (Cài đặt → Ngôn ngữ) ----------------
const STR = {
  vi: {
    title: 'ĐÂY LÀ AI?', play: 'TẶNG QUÀ ĐỂ CHƠI', idle: 'Tặng quà để lộ<br>ảnh của bạn!',
    cuts: (n) => `${n} LÁT CẮT`, pixels: (n) => `${n} PIXEL`, next: 'TIẾP',
    coins: (n) => `${n} xu`, sent: (g) => `đã tặng ${g}`, thanks: (g) => `CẢM ƠN BẠN ĐÃ TẶNG ${g}!`,
    music: '🔇 Bấm vào màn hình để bật nhạc', locale: 'vi-VN',
  },
  en: {
    title: 'WHO IS THIS?', play: 'SEND A GIFT TO PLAY', idle: 'Send a gift to reveal<br>your photo!',
    cuts: (n, k) => `${n} ${k === 1 ? 'CUT' : 'CUTS'}`, pixels: (n, k) => `${n} ${k === 1 ? 'PIXEL' : 'PIXELS'}`, next: 'NEXT',
    coins: (n, k) => `${n} ${k === 1 ? 'coin' : 'coins'}`, sent: (g) => `sent ${g}`, thanks: (g) => `THANK YOU FOR THE ${g}!`,
    music: '🔇 Click the screen to turn on music', locale: 'en-US',
  },
};
const L = () => STR[settings.language] || STR.vi;
const fmt = (n) => n.toLocaleString(L().locale);
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// tên quà hiển thị (tiếng Việt); giftName/name giữ tên TikTok để khớp quà
const giftLabel = (t) => (settings.language === 'en' ? '' : t.displayName) || t.giftName || t.name || '';
function giftIconUrl(turnOrGift) {
  const name = (turnOrGift.giftName || turnOrGift.name || '').toLowerCase();
  return turnOrGift.giftIcon || settings.giftIcons?.[name] || '';
}
function giftIconHtml(t, cls = '') {
  const url = giftIconUrl(t);
  return url ? `<img class="${cls}" src="${url}" alt="">` : `<span class="${cls}">${escapeHtml(t.emoji || '🎁')}</span>`;
}
function avatarHtml(t, cls = 'ava') {
  const letter = escapeHtml((t.nickname || '?').trim().charAt(0).toUpperCase() || '?');
  const bg = `hsl(${hash(t.uniqueId || t.nickname) % 360},60%,45%)`;
  const img = t.avatar ? `<img src="${t.avatar}" alt="" onerror="this.remove()">` : '';
  return `<span class="${cls}" style="background:${bg}">${letter}${img}</span>`;
}

function renderGiftPanel() {
  const gifts = settings.gifts.filter((g) => g.enabled && g.name);
  $('giftPanel').innerHTML = gifts.map((g) => `
    <div class="gcard snowcap">
      <div class="gic">${giftIconHtml(g)}<span class="hat">${HAT_SVG}</span></div>
      <div class="gn">${escapeHtml(giftLabel(g))}</div>
      <div class="gc">${L().coins(fmt(g.coins), g.coins)}</div>
      <div class="gr">${g.resolution}×${g.resolution}</div>
    </div>`).join('');
}

function renderQueue() {
  const q = $('queue');
  if (!queue.length) { q.innerHTML = ''; return; }
  const show = queue.slice(0, 3);
  q.innerHTML = `<span class="lbl outline">${L().next}</span>` +
    show.map((t) => `<div class="chip">${avatarHtml(t)}<span class="nm">${escapeHtml(t.nickname)}</span>${giftIconHtml(t, 'gi')}</div>`).join('') +
    (queue.length > 3 ? `<div class="chip more">+${queue.length - 3}</div>` : '');
}

function setPill(turn) {
  if (!turn) {
    $('pill').innerHTML = `<span class="em">🎁</span><span>${L().play}</span>`;
  } else {
    $('pill').innerHTML = `${giftIconHtml(turn, 'em')}<span>${escapeHtml(giftLabel(turn).toUpperCase())} · ${turn.resolution}×${turn.resolution}</span>`;
  }
}
function applyLanguage() {
  const s = L();
  document.documentElement.lang = settings.language === 'en' ? 'en' : 'vi';
  document.title = s.title + ' – LIVE';
  $('title').textContent = s.title;
  $('idleHint').innerHTML = s.idle;
  $('musicHint').textContent = s.music;
  if (block.mesh) {
    setPill(game.turn);
    setCounter(game.state === 'idle');
  }
}
function setCounter(idle) {
  $('idleHint').style.display = idle ? '' : 'none';
  $('cuts').style.display = idle ? 'none' : '';
  $('pixels').style.display = idle ? 'none' : '';
  if (!idle) {
    goldText($('cuts'), L().cuts(fmt(block.cutCount), block.cutCount));
    goldText($('pixels'), L().pixels(fmt(block.pixelCount()), block.pixelCount()));
  }
}

function addNote(turn) {
  const el = document.createElement('div');
  el.className = 'note';
  el.innerHTML = `${avatarHtml(turn)}<b>${escapeHtml(turn.nickname)}</b><span>${L().sent(escapeHtml(giftLabel(turn)) + (turn.count > 1 ? ' x' + turn.count : ''))}!</span>`;
  const notes = $('notes');
  notes.prepend(el);
  while (notes.children.length > 3) notes.lastChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, 4500);
}

function showThanks(turn) {
  $('thAva').innerHTML = avatarHtml(turn) + `<span class="hat">${HAT_SVG}</span>`;
  $('thName').textContent = '@' + (turn.uniqueId || turn.nickname);
  $('thText').innerHTML = `${L().thanks(escapeHtml(giftLabel(turn).toUpperCase()))} ${giftIconHtml(turn)}`;
  $('thanks').classList.add('show');
  $('title').style.opacity = 0;
}
function hideThanks() {
  $('thanks').classList.remove('show');
  $('title').style.opacity = 1;
}

function giftRain(turn) {
  const icon = giftIconUrl(turn);
  for (let i = 0; i < 16; i++) {
    const el = document.createElement('div');
    el.className = 'rain';
    el.innerHTML = icon ? `<img src="${icon}" alt="">` : escapeHtml(turn.emoji || '🎁');
    el.style.left = Math.random() * 1000 - 20 + 'px';
    el.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    el.style.animationDuration = 1.3 + Math.random() * 1.2 + 's';
    el.style.animationDelay = Math.random() * 0.7 + 's';
    stage.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }
}

// Pháo tuyết + sao (vẽ trong christmas.js)
const fx = $('fx').getContext('2d');
function burst() { burstXmas(540, 900); }
function drawConfetti(dt) {
  fx.clearRect(0, 0, W, H);
  drawSnowfall(fx, dt);
  drawBurst(fx, dt);
}

// ---------------- Giá treo avatar trên dây đèn ----------------
// 2 khung sát chữ tiêu đề, 2 khung ở mép vòng tầm gửi (chừa chú lùn ở giữa vòng)
const SHELF_X = [272, 808, 175, 905];
const SHELF_SIZE = 4;
const shelf = []; // phần tử DOM, mới nhất ở đầu
function slotPos(i) {
  const x = SHELF_X[i];
  return { x, y: topWireY(x) };
}
function placeFrames() {
  shelf.forEach((el, i) => {
    const p = slotPos(i);
    el.style.left = p.x + 'px';
    el.style.top = p.y + 'px';
  });
}
function blockScreenRect() {
  const hx = block.halfSize('x'), hz = block.halfSize('z');
  const g = block.group.position;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const v = new THREE.Vector3(g.x + sx * hx, g.y + BH, g.z + sz * hz).project(camera);
    const px = ((v.x + 1) / 2) * W, py = ((1 - v.y) / 2) * H;
    x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
function hangOnShelf(turn, px) {
  if (!turn || !px) return;
  const N = turn.resolution;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px), N, N), 0, 0);
  const url = c.toDataURL();

  const el = document.createElement('div');
  el.className = 'frame hidden';
  el.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
  el.innerHTML = `<div class="fr"><img src="${url}" alt=""></div><div class="clip"></div>`;
  $('shelf').appendChild(el);
  shelf.unshift(el);
  while (shelf.length > SHELF_SIZE) {
    const old = shelf.pop();
    old.classList.add('drop');
    setTimeout(() => old.remove(), 900);
  }
  // đặt khung mới ngay vị trí đích (ẩn), các khung cũ trượt sang
  const p0 = slotPos(0);
  el.style.left = p0.x + 'px';
  el.style.top = p0.y + 'px';
  requestAnimationFrame(placeFrames);

  // ảnh bay từ thớt lên giá
  const r = blockScreenRect();
  const fly = document.createElement('img');
  fly.className = 'flyer';
  fly.src = url;
  Object.assign(fly.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
  stage.appendChild(fly);
  const IMG = 92, TOPPAD = 22; // khớp với CSS .frame
  requestAnimationFrame(() => requestAnimationFrame(() => {
    Object.assign(fly.style, { left: p0.x - IMG / 2 + 'px', top: p0.y + TOPPAD + 'px', width: IMG + 'px', height: IMG + 'px', transform: 'rotate(-8deg)' });
  }));
  setTimeout(() => { el.classList.remove('hidden'); fly.remove(); }, 950);
}

// ---------------- Hàng chờ & lượt chơi ----------------
let queue = [];
try { queue = JSON.parse(localStorage.getItem('aiday-queue') || '[]'); } catch {}
function saveQueue() {
  localStorage.setItem('aiday-queue', JSON.stringify(queue.slice(0, 300)));
  renderQueue();
}

// state: idle | loading | intro | cutting | reveal | outro
let game = { state: 'boot', t0: 0, turn: null, seq: [], applied: 0 };
let clock = 0;

function setState(state) {
  game.state = state;
  game.t0 = clock;
}

async function showIdle() {
  game.turn = null;
  block.setup(16, toPixels(questionArt(), 16));
  block.cutAll();
  setPill(null);
  setCounter(true);
  block.group.position.set(0, 10, 0);
  setState('idle');
  knifeRest();
}

async function nextTurn() {
  const turn = queue.shift();
  saveQueue();
  if (!turn) return showIdle();
  setState('loading');
  game.turn = turn;
  let px;
  try { px = await pixelsForTurn(turn); } catch { px = toPixels(fallbackArt(turn.nickname), turn.resolution); }
  if (game.turn !== turn) return;
  block.setup(turn.resolution, px);
  game.px = px;
  game.seq = cutSequence(turn.resolution);
  game.applied = 0;
  block.group.position.set(0, 12, 0);
  setPill(turn);
  setCounter(false);
  giftRain(turn);
  knifeRest();
  setState('intro');
}

function onTurn(turn) {
  addNote(turn);
  queue.push(turn);
  saveQueue();
  if (game.state === 'idle') setState('outro');
}

const INTRO = 0.9, OUTRO = 0.55;
function step(dt) {
  const t = clock - game.t0;
  const g = block.group;
  switch (game.state) {
    case 'idle': {
      const k = Math.min(1, t / 0.8);
      g.position.y = 10 * (1 - easeOutBack(k));
      g.position.x = 0;
      g.rotation.y = 0;
      if (queue.length) setState('outro');
      break;
    }
    case 'intro': {
      const k = Math.min(1, t / INTRO);
      g.position.set(0, 12 * (1 - easeOutBack(k)), 0);
      if (k >= 1) setState('cutting');
      break;
    }
    case 'cutting': {
      const total = game.seq.length;
      const dtCut = Math.max(0.01, settings.cutSeconds / Math.max(1, total));
      const kf = t / dtCut;
      const done = Math.min(total, Math.floor(kf + 0.5));
      while (game.applied < done) {
        const c = game.seq[game.applied++];
        block.addCut(c.axis, c.pos, c.level, clock);
        if (settings.sfx?.enabled !== false) playChop(settings.sfx?.volume ?? 0.6);
      }
      setCounter(false);
      if (total === 0 || kf >= total) {
        knifeRest();
        setState('reveal');
        showThanks(game.turn);
        burst();
        break;
      }
      const ki = Math.min(total - 1, Math.floor(kf));
      const ph = kf - ki;
      const c = game.seq[ki];
      const dip = Math.sin(Math.PI * Math.min(1, ph));
      knifeState.ty = BH + 1.6 - (BH + 1.55) * dip;
      knifeState.tsc = 1;
      if (c.axis === 'x') {
        knifeState.tx = block.lineCoord('x', c.pos);
        knifeState.tz = block.halfSize('z') + 0.9;
        knifeState.trot = Math.PI / 2;
      } else {
        knifeState.tz = block.lineCoord('z', c.pos);
        knifeState.tx = -block.halfSize('x') - 0.9;
        knifeState.trot = 0;
      }
      break;
    }
    case 'reveal': {
      g.position.y = Math.sin(Math.min(1, t / 0.4) * Math.PI) * 0.6;
      if (t >= settings.revealSeconds) {
        hideThanks();
        hangOnShelf(game.turn, game.px);
        setState('outro');
      }
      break;
    }
    case 'outro': {
      const k = Math.min(1, t / OUTRO);
      g.position.x = -26 * easeIn(k);
      g.rotation.y = 0.5 * easeIn(k);
      if (k >= 1) {
        g.rotation.y = 0;
        hideThanks();
        nextTurn();
      }
      break;
    }
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  clock += dt;
  step(dt);
  block.update(clock, dt);
  updateKnife(dt, game.state === 'cutting');
  drawConfetti(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

function control(action) {
  if (action === 'clear') { queue = []; saveQueue(); }
  if (action === 'skip' && ['intro', 'cutting', 'reveal', 'loading'].includes(game.state)) {
    hideThanks();
    setState('outro');
  }
}

// ---------------- Nhạc nền ----------------
const music = $('music');
function applyMusic() {
  const m = settings.music || {};
  const want = m.enabled && m.file && params.get('music') !== '0';
  const src = want ? '/music/' + encodeURIComponent(m.file) : '';
  music.volume = Number(m.volume ?? 0.4);
  if (!want) { music.pause(); music.removeAttribute('src'); return; }
  if (!music.src.endsWith(src)) music.src = src;
  music.play().then(() => { $('musicHint').style.display = 'none'; })
    .catch(() => { $('musicHint').style.display = 'block'; });
}
for (const ev of ['pointerdown', 'keydown']) {
  addEventListener(ev, () => { if (music.src && music.paused) applyMusic(); });
}

// ---------------- WebSocket ----------------
function connectWs() {
  const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
  ws.onopen = () => $('conn').classList.add('ok');
  ws.onclose = () => { $('conn').classList.remove('ok'); setTimeout(connectWs, 2000); };
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.type === 'settings') {
      settings = msg.settings;
      applyLanguage();
      renderGiftPanel();
      renderQueue();
      applyMusic();
    } else if (msg.type === 'turn') onTurn(msg.turn);
    else if (msg.type === 'control') control(msg.action);
  };
}

// Chế độ thử nhanh: /?demo=1 tự tạo quà giả
if (params.get('demo')) {
  const names = ['Mai Anh', 'Tuấn', 'Linh Chi', 'Bảo', 'Ngọc', 'Hoàng', 'Thảo My'];
  setInterval(() => {
    const gifts = settings.gifts.filter((g) => g.enabled);
    if (!gifts.length || queue.length > 4) return;
    const g = gifts[(Math.random() * gifts.length) | 0];
    const n = names[(Math.random() * names.length) | 0];
    onTurn({ id: String(Math.random()), uniqueId: n, nickname: n, avatar: '', giftName: g.name, displayName: g.displayName, emoji: g.emoji, giftIcon: '', count: 1, resolution: g.resolution });
  }, 4000);
}

setupDecor();
setupDecor3D($('deco3d'));
renderQueue();
showIdle().then(() => {
  if (queue.length) setState('outro');
});
connectWs();
requestAnimationFrame(frame);
