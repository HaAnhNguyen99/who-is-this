// Trang trí Giáng sinh: cành thông, quả châu, kẹo gậy, đèn nháy, lấp lánh, tuyết rơi, pháo tuyết + sao.
const W = 1080, H = 1920;

export const HAT_SVG = `<svg viewBox="0 0 100 90" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<path d="M12 70 C16 36 40 10 70 13 C86 15 95 30 93 49 C86 41 78 39 72 45 C67 52 70 62 76 70 Z" fill="#d8162a"/>
<path d="M30 52 C36 34 52 22 68 22" stroke="#ff6b78" stroke-width="5" stroke-linecap="round" fill="none" opacity=".55"/>
<path d="M72 45 C78 39 86 41 93 49 L90 56 C84 50 78 50 74 56 Z" fill="#a50d1e" opacity=".6"/>
<rect x="4" y="61" width="80" height="22" rx="11" fill="#fff" stroke="#d9e2ec" stroke-width="2"/>
<circle cx="91" cy="55" r="10" fill="#fff" stroke="#d9e2ec" stroke-width="2"/>
</svg>`;

// Chữ vàng viền đỏ sẫm: lớp viền nằm ở ::before, đọc từ data-t
export function goldText(el, text) {
  if (el.dataset.t === text) return;
  el.dataset.t = text;
  el.textContent = text;
}

const rnd = (a, b) => a + Math.random() * (b - a);
const GREENS = ['#0d4426', '#145c34', '#1b6f40', '#24854d', '#2f9a5a'];

function needleBranch(g, x, y, ang, len, depth) {
  g.strokeStyle = '#4a2e18';
  g.lineWidth = Math.max(2, depth * 2 + 2);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
  g.stroke();
  for (let d = 4; d < len; d += 5) {
    const px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d;
    const nl = 30 * (1 - (d / len) * 0.45) * (0.7 + depth * 0.15);
    for (const side of [-1, 1]) {
      const na = ang + side * rnd(0.75, 1.05);
      g.strokeStyle = GREENS[(Math.random() * GREENS.length) | 0];
      g.lineWidth = rnd(3, 5);
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + Math.cos(na) * nl, py + Math.sin(na) * nl);
      g.stroke();
    }
  }
  if (depth > 0) {
    for (const t of [0.3, 0.55, 0.78]) {
      const side = Math.random() < 0.5 ? -1 : 1;
      needleBranch(g, x + Math.cos(ang) * len * t, y + Math.sin(ang) * len * t, ang + side * rnd(0.45, 0.75), len * rnd(0.38, 0.5), depth - 1);
    }
  }
}

function hollyLeaf(g, x, y, ang, s) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.fillStyle = '#17602f';
  g.beginPath();
  g.moveTo(0, 0);
  const pts = 5;
  for (let i = 1; i <= pts; i++) g.quadraticCurveTo((i - 0.5) * s / pts, -s * 0.38, i * s / pts, -s * 0.16 * (i === pts ? 0 : 1));
  for (let i = pts - 1; i >= 0; i--) g.quadraticCurveTo((i + 0.5) * s / pts, s * 0.38, i * s / pts, s * 0.16 * (i === 0 ? 0 : 1));
  g.fill();
  g.strokeStyle = '#2f8a4a';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(s * 0.9, 0);
  g.stroke();
  g.restore();
}

function berries(g, x, y, n = 3) {
  for (let i = 0; i < n; i++) {
    const bx = x + rnd(-14, 14), by = y + rnd(-12, 12), r = rnd(9, 13);
    const gr = g.createRadialGradient(bx - r * 0.35, by - r * 0.35, 1, bx, by, r);
    gr.addColorStop(0, '#ff8a8a');
    gr.addColorStop(0.35, '#e01b2e');
    gr.addColorStop(1, '#7a0712');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(bx, by, r, 0, Math.PI * 2);
    g.fill();
  }
}

function holly(g, x, y, ang) {
  hollyLeaf(g, x, y, ang - 0.5, 70);
  hollyLeaf(g, x, y, ang + 0.5, 64);
  hollyLeaf(g, x, y, ang + Math.PI - 0.2, 50);
  berries(g, x, y, 3);
}

function bauble(g, x, y, r, stringTop) {
  g.strokeStyle = 'rgba(255,230,160,.8)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, stringTop);
  g.lineTo(x, y - r);
  g.stroke();
  g.fillStyle = '#b8860b';
  g.fillRect(x - r * 0.28, y - r - r * 0.25, r * 0.56, r * 0.3);
  const gr = g.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.05, x, y, r);
  gr.addColorStop(0, '#fff6c8');
  gr.addColorStop(0.35, '#f2c14e');
  gr.addColorStop(0.8, '#c08616');
  gr.addColorStop(1, '#7a5208');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  // hoa văn bông tuyết mờ
  g.strokeStyle = 'rgba(255,255,255,.45)';
  g.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    g.beginPath();
    g.moveTo(x, y + r * 0.1);
    g.lineTo(x + Math.cos(a) * r * 0.42, y + r * 0.1 + Math.sin(a) * r * 0.42);
    g.stroke();
  }
}

function candyCane(g, x, y, len, ang) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  const path = new Path2D();
  path.moveTo(0, len);
  path.lineTo(0, 0);
  path.arc(-34, 0, 34, 0, Math.PI, true);
  g.lineCap = 'round';
  g.lineWidth = 26;
  g.strokeStyle = '#fbf4ee';
  g.stroke(path);
  g.setLineDash([16, 16]);
  g.lineCap = 'butt';
  g.strokeStyle = '#d8162a';
  g.lineWidth = 22;
  g.stroke(path);
  g.setLineDash([]);
  g.restore();
}

function snowflakeGlyph(g, x, y, r, alpha) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = `rgba(220,240,255,${alpha})`;
  g.lineWidth = Math.max(1.5, r / 7);
  g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    g.rotate(Math.PI / 3);
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(0, -r);
    g.moveTo(0, -r * 0.55); g.lineTo(-r * 0.25, -r * 0.8);
    g.moveTo(0, -r * 0.55); g.lineTo(r * 0.25, -r * 0.8);
    g.stroke();
  }
  g.restore();
}

// đường dây đèn võng xuống (bezier bậc 2)
function wirePoint(a, b, c, t) {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
}
const WIRES = [
  { a: [-20, 30], b: [300, 150], c: [560, 40], n: 10 },
  { a: [520, 40], b: [790, 150], c: [1100, 30], n: 10 },
  { a: [-20, 1760], b: [200, 1880], c: [470, 1890], n: 8 },
  { a: [610, 1890], b: [880, 1880], c: [1100, 1760], n: 8 },
];

function drawDecorCanvas(cv) {
  const g = cv.getContext('2d');
  g.clearRect(0, 0, W, H);
  // bông tuyết mờ trên nền
  for (let i = 0; i < 26; i++) snowflakeGlyph(g, rnd(20, 1060), rnd(260, 1700), rnd(10, 22), rnd(0.12, 0.3));

  // cành thông 4 góc
  const corner = (x, y, angs) => angs.forEach((a) => needleBranch(g, x, y, a, rnd(230, 300), 2));
  corner(-30, -30, [0.15, 0.55, 1.0, 1.35]);
  corner(1110, -30, [Math.PI - 0.15, Math.PI - 0.55, Math.PI - 1.0, Math.PI - 1.35]);
  corner(-30, 1950, [-0.15, -0.5, -0.95, -1.3]);
  corner(1110, 1950, [-Math.PI + 0.15, -Math.PI + 0.5, -Math.PI + 0.95, -Math.PI + 1.3]);

  // ô rô
  holly(g, 150, 60, 0.4);
  holly(g, 960, 110, 2.6);
  holly(g, 110, 1840, -0.5);
  holly(g, 980, 1800, -2.4);

  // quả châu, kẹo gậy
  bauble(g, 52, 420, 50, 140);
  bauble(g, 1050, 340, 40, 120);
  bauble(g, 30, 1640, 46, 1500);
  bauble(g, 1062, 1110, 38, 960);
  candyCane(g, 30, 830, 260, 0.18);

  // dây đèn
  g.strokeStyle = '#1d2b1f';
  g.lineWidth = 3;
  for (const w of WIRES) {
    g.beginPath();
    g.moveTo(...w.a);
    g.quadraticCurveTo(...w.b, ...w.c);
    g.stroke();
  }
}

function addLights(layer) {
  for (const w of WIRES) {
    for (let i = 0; i < w.n; i++) {
      const [x, y] = wirePoint(w.a, w.b, w.c, (i + 0.5) / w.n);
      const el = document.createElement('div');
      el.className = 'bulb';
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.style.animationDelay = rnd(-2, 0) + 's';
      el.style.animationDuration = rnd(0.9, 1.8) + 's';
      layer.appendChild(el);
    }
  }
}

const SPARKLES = [
  [250, 1210, 40], [830, 1200, 34], [880, 1320, 26], [190, 1330, 24], [960, 1250, 18],
  [120, 1470, 22], [520, 1475, 18], [960, 1465, 26], [330, 1760, 20], [760, 1755, 24],
  [160, 210, 20], [930, 260, 22],
];
function addSparkles(layer) {
  for (const [x, y, s] of SPARKLES) {
    const el = document.createElement('div');
    el.className = 'sparkle';
    el.textContent = '✦';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.fontSize = s + 'px';
    el.style.animationDelay = rnd(-2, 0) + 's';
    el.style.animationDuration = rnd(1.2, 2.2) + 's';
    layer.appendChild(el);
  }
}

// toạ độ y của dây đèn phía trên tại vị trí x (để treo khung ảnh)
export function topWireY(x) {
  const w = x < 540 ? WIRES[0] : WIRES[1];
  let best = w.a[1], bd = 1e9;
  for (let i = 0; i <= 200; i++) {
    const [px, py] = wirePoint(w.a, w.b, w.c, i / 200);
    if (Math.abs(px - x) < bd) { bd = Math.abs(px - x); best = py; }
  }
  return best;
}

export function setupDecor() {
  drawDecorCanvas(document.getElementById('deco'));
  addLights(document.getElementById('lights'));
  addSparkles(document.getElementById('sparkles'));
}

// ---------- Tuyết rơi ----------
const flakes = Array.from({ length: 110 }, () => newFlake(true));
function newFlake(anywhere) {
  const r = Math.random() < 0.15 ? rnd(7, 12) : rnd(1.5, 4.5);
  return { x: rnd(0, W), y: anywhere ? rnd(0, H) : rnd(-60, -10), r, vy: 40 + r * 14 + rnd(0, 30), ph: rnd(0, 6.28), a: rnd(0.5, 0.95) };
}
export function drawSnowfall(g, dt) {
  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    f.y += f.vy * dt;
    f.ph += dt * 1.3;
    f.x += Math.sin(f.ph) * 18 * dt;
    if (f.y > H + 20) flakes[i] = newFlake(false);
    if (f.r > 6) {
      snowflakeGlyph(g, f.x, f.y, f.r, f.a);
    } else {
      g.globalAlpha = f.a;
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = 1;
    }
  }
}

// ---------- Pháo tuyết + sao khi lộ hết ảnh ----------
let parts = [];
export function burstXmas(x, y) {
  for (let i = 0; i < 160; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
    const v = 900 + Math.random() * 1300;
    parts.push({
      x: x + (Math.random() - 0.5) * 300, y,
      vx: Math.cos(a) * v * 0.7, vy: Math.sin(a) * v,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 8,
      s: rnd(12, 26), star: Math.random() < 0.55, life: 3 + Math.random(),
    });
  }
}
function star(g, s) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? s * 0.45 : s;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath();
  const gr = g.createLinearGradient(0, -s, 0, s);
  gr.addColorStop(0, '#fff4b8');
  gr.addColorStop(1, '#f0a81c');
  g.fillStyle = gr;
  g.fill();
}
export function drawBurst(g, dt) {
  parts = parts.filter((p) => (p.life -= dt) > 0 && p.y < H + 50);
  for (const p of parts) {
    p.vy += 1900 * dt;
    p.vx *= 1 - 1.5 * dt;
    p.vy *= 1 - 1.4 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.r += p.vr * dt;
    g.save();
    g.globalAlpha = Math.min(1, p.life);
    if (p.star) {
      g.translate(p.x, p.y);
      g.rotate(p.r);
      star(g, p.s * 0.7);
    } else {
      g.translate(p.x, p.y);
      g.rotate(p.r);
      snowflakeGlyph(g, 0, 0, p.s * 0.7, 1);
    }
    g.restore();
  }
}
