// Game "ĐÂY LÀ AI?" cho TikTok LIVE
// Chạy: npm start  →  mở http://localhost:3000/settings.html
const path = require('path');
const fs = require('fs');
const http = require('http');
const express = require('express');
const { WebSocketServer } = require('ws');
const { TikTokLiveConnection, WebcastEvent, ControlEvent, getRandomPresets } = require('tiktok-live-connector');
const GIFT_CATALOG = require('./gift-catalog.js');

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const MUSIC_DIR = path.join(DATA_DIR, 'music');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
fs.mkdirSync(MUSIC_DIR, { recursive: true });

// ---------- Cài đặt ----------
const DEFAULT_SETTINGS = {
  username: '',
  apiKey: '',
  language: 'vi',
  cutSeconds: 8,
  revealSeconds: 3,
  otherGifts: { enabled: false, resolution: 16 },
  // Quà không có trong bảng quà: chọn độ nét theo số xu
  priceTiers: {
    enabled: true,
    tiers: [
      { label: 'Tiền lẻ & bình dân', min: 5, max: 99, resolution: 64 },
      { label: 'Tiêu chuẩn', min: 100, max: 199, resolution: 96 },
      { label: 'Cao cấp', min: 200, max: 299, resolution: 128 },
      { label: 'VIP & đặc biệt', min: 300, max: 1000000, resolution: 160 },
    ],
  },
  gifts: [
    { name: 'Rose', displayName: 'Hoa hồng', emoji: '🌹', coins: 1, resolution: 32, enabled: true },
    { name: 'Finger Heart', displayName: 'Bắn tim', emoji: '🫰', coins: 5, resolution: 64, enabled: true },
    { name: 'Doughnut', displayName: 'Bánh donut', emoji: '🍩', coins: 30, resolution: 96, enabled: true },
    { name: 'Hand Heart', displayName: 'Tim bằng tay', emoji: '🫶', coins: 100, resolution: 128, enabled: true },
  ],
  music: { enabled: true, file: '', volume: 0.4 },
  sfx: { enabled: true, volume: 0.6 },
};

// Tên tiếng Việt mặc định cho các quà phổ biến (dùng khi chưa đặt tên hiển thị)
const VI_NAMES = {
  'rose': 'Hoa hồng',
  'finger heart': 'Bắn tim',
  'doughnut': 'Bánh donut',
  'hand heart': 'Tim bằng tay',
  'tiktok': 'TikTok',
  'heart me': 'Thả tim',
  'perfume': 'Nước hoa',
  'ice cream cone': 'Kem ốc quế',
  'cap': 'Mũ lưỡi trai',
  'sunglasses': 'Kính râm',
  'galaxy': 'Dải ngân hà',
  'lion': 'Sư tử',
  'universe': 'Vũ trụ',
};

function clampInt(v, min, max, def) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
}
function clampNum(v, min, max, def) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
}

function sanitizeSettings(s) {
  s = s && typeof s === 'object' ? s : {};
  const d = DEFAULT_SETTINGS;
  const gifts = Array.isArray(s.gifts) ? s.gifts : d.gifts;
  return {
    username: String(s.username ?? '').trim().replace(/^@/, '').slice(0, 64),
    apiKey: String(s.apiKey ?? '').trim().slice(0, 200),
    language: s.language === 'en' ? 'en' : 'vi',
    cutSeconds: clampNum(s.cutSeconds, 2, 60, d.cutSeconds),
    revealSeconds: clampNum(s.revealSeconds, 1, 30, d.revealSeconds),
    otherGifts: {
      enabled: !!s.otherGifts?.enabled,
      resolution: clampInt(s.otherGifts?.resolution, 4, 160, d.otherGifts.resolution),
    },
    priceTiers: {
      enabled: s.priceTiers?.enabled !== false,
      tiers: d.priceTiers.tiers.map((t, i) => ({
        ...t,
        resolution: clampInt(s.priceTiers?.tiers?.[i]?.resolution, 4, 160, t.resolution),
      })),
    },
    gifts: gifts.slice(0, 30).map((g) => ({
      name: String(g?.name ?? '').trim().slice(0, 60),
      displayName: String(g?.displayName ?? VI_NAMES[String(g?.name ?? '').trim().toLowerCase()] ?? '').trim().slice(0, 60),
      emoji: String(g?.emoji ?? '🎁').slice(0, 8),
      coins: clampInt(g?.coins, 0, 1000000, 1),
      resolution: clampInt(g?.resolution, 4, 160, 32),
      enabled: g?.enabled !== false,
    })),
    music: {
      enabled: s.music?.enabled !== false,
      file: String(s.music?.file ?? '').replace(/[\\/]/g, ''),
      volume: clampNum(s.music?.volume, 0, 1, d.music.volume),
    },
    sfx: {
      enabled: s.sfx?.enabled !== false,
      volume: clampNum(s.sfx?.volume, 0, 1, d.sfx.volume),
    },
  };
}

let settings;
try {
  settings = sanitizeSettings(JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')));
} catch {
  settings = sanitizeSettings(DEFAULT_SETTINGS);
}
function saveSettings() {
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));
}
saveSettings();

// Ảnh quà học được từ LIVE (tên quà viết thường → url ảnh)
const giftIcons = {};
const giftLog = []; // nhật ký quà gần đây

// ---------- HTTP ----------
const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/vendor/three', express.static(path.join(__dirname, 'node_modules/three/build')));
app.use('/vendor/three-jsm', express.static(path.join(__dirname, 'node_modules/three/examples/jsm')));
app.use('/music', express.static(MUSIC_DIR));

app.get('/api/settings', (req, res) => res.json(publicState()));
app.get('/api/catalog', (req, res) => res.json(GIFT_CATALOG));
app.post('/api/settings', (req, res) => {
  const prevUser = settings.username;
  const prevKey = settings.apiKey;
  settings = sanitizeSettings(req.body);
  saveSettings();
  broadcast({ type: 'settings', settings: clientSettings() });
  if (wantConnected && (prevUser !== settings.username || prevKey !== settings.apiKey)) {
    connectTikTok();
  }
  res.json({ ok: true, settings });
});

app.get('/api/music', (req, res) => {
  const files = fs.readdirSync(MUSIC_DIR).filter((f) => /\.(mp3|m4a|ogg|wav|aac|flac)$/i.test(f));
  res.json(files);
});
// Tải nhạc lên: ghi thẳng xuống ổ đĩa trong lúc nhận (không giữ cả file trong bộ nhớ), tối đa 2 GB
const MAX_MUSIC_BYTES = 2 * 1024 * 1024 * 1024;
app.post('/api/music', (req, res) => {
  let name = decodeURIComponent(String(req.headers['x-filename'] || 'nhac.mp3'));
  name = path.basename(name).replace(/[^\p{L}\p{N}._ -]/gu, '_').slice(0, 100);
  if (!/\.(mp3|m4a|ogg|wav|aac|flac)$/i.test(name)) return res.status(400).json({ error: 'Chỉ nhận file mp3, m4a, ogg, wav, aac, flac' });
  const size = Number(req.headers['content-length'] || 0);
  if (size > MAX_MUSIC_BYTES) return res.status(413).json({ error: 'File quá lớn (tối đa 2 GB)' });
  const finalPath = path.join(MUSIC_DIR, name);
  const tmpPath = finalPath + '.uploading';
  const out = fs.createWriteStream(tmpPath);
  let received = 0, failed = false;
  const fail = (code, msg) => {
    if (failed) return;
    failed = true;
    out.destroy();
    fs.rm(tmpPath, { force: true }, () => {});
    if (!res.headersSent) res.status(code).json({ error: msg });
  };
  req.on('data', (chunk) => {
    received += chunk.length;
    if (received > MAX_MUSIC_BYTES) { req.unpipe(out); fail(413, 'File quá lớn (tối đa 2 GB)'); req.resume(); }
  });
  req.on('aborted', () => fail(400, 'Tải lên bị ngắt giữa chừng'));
  out.on('error', (e) => fail(500, 'Không ghi được file: ' + e.message));
  out.on('finish', () => {
    if (failed) return;
    if (!received) return fail(400, 'File rỗng');
    fs.rename(tmpPath, finalPath, (e) => {
      if (e) return fail(500, 'Không lưu được file: ' + e.message);
      res.json({ ok: true, file: name, bytes: received });
    });
  });
  req.pipe(out);
});
app.delete('/api/music/:file', (req, res) => {
  const f = path.join(MUSIC_DIR, path.basename(req.params.file));
  if (fs.existsSync(f)) fs.unlinkSync(f);
  res.json({ ok: true });
});

// Ảnh avatar/quà từ CDN TikTok: đi qua server để trình duyệt đọc được pixel (CORS)
const ALLOWED_IMG_HOSTS = /(^|\.)(tiktokcdn\.com|tiktokcdn-us\.com|tiktokcdn-eu\.com|tiktokv\.com|ibyteimg\.com|byteimg\.com|muscdn\.com|tiktok\.com)$/i;
app.get('/img', async (req, res) => {
  try {
    const u = new URL(String(req.query.u || ''));
    if (u.protocol !== 'https:' || !ALLOWED_IMG_HOSTS.test(u.hostname)) return res.status(400).end();
    const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return res.status(502).end();
    res.set('Content-Type', r.headers.get('content-type') || 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(Buffer.from(await r.arrayBuffer()));
  } catch {
    res.status(502).end();
  }
});

app.post('/api/connect', (req, res) => {
  wantConnected = true;
  connectTikTok();
  res.json({ ok: true });
});
app.post('/api/disconnect', (req, res) => {
  wantConnected = false;
  disconnectTikTok('Đã ngắt kết nối');
  res.json({ ok: true });
});

// Thử tặng quà (không cần live)
app.post('/api/test-gift', (req, res) => {
  const giftName = String(req.body?.giftName || 'Rose');
  const nickname = String(req.body?.nickname || 'Người xem ' + Math.floor(Math.random() * 900 + 100));
  handleGift({
    userId: 'test-' + Date.now(),
    uniqueId: nickname.replace(/\s+/g, '').toLowerCase(),
    nickname,
    avatar: '',
    giftName,
    giftIcon: '',
    coins: Number(req.body?.coins) || 0,
    count: 1,
    test: true,
  });
  res.json({ ok: true });
});
app.post('/api/control', (req, res) => {
  const action = String(req.body?.action || '');
  if (['skip', 'clear'].includes(action)) broadcast({ type: 'control', action });
  res.json({ ok: true });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
function broadcast(msg) {
  const data = JSON.stringify(msg);
  for (const c of wss.clients) if (c.readyState === 1) c.send(data);
}
function clientSettings() {
  const { apiKey, ...rest } = settings;
  return { ...rest, giftIcons };
}
function publicState() {
  return { settings, status, giftLog, giftIcons };
}
wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'settings', settings: clientSettings() }));
  ws.send(JSON.stringify({ type: 'status', status }));
});

// ---------- Quà → lượt chơi ----------
// so khớp tên không phân biệt hoa thường, dấu, khoảng trắng, dấu câu
function norm(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')
    .toLowerCase().replace(/[^a-z0-9]/g, '');
}
const CATALOG_BY_NAME = new Map(GIFT_CATALOG.map((c) => [norm(c.name), c]));

// Quà trong bảng quà (khớp tên TikTok hoặc tên hiển thị, vì TikTok có thể gửi tên tiếng Việt)
function findGiftConfig(name) {
  const key = norm(name);
  return settings.gifts.find((g) => g.enabled && (norm(g.name) === key || (g.displayName && norm(g.displayName) === key)));
}
function tierFor(coins) {
  if (!settings.priceTiers.enabled || !(coins > 0)) return null;
  return settings.priceTiers.tiers.find((t) => coins >= t.min && coins <= t.max) || null;
}

function handleGift(g) {
  const cfg = findGiftConfig(g.giftName);
  const cat = CATALOG_BY_NAME.get(norm(g.giftName));
  const coins = g.coins || cat?.coins || 0;
  let resolution = null;
  let displayName = '';
  if (cfg) {
    resolution = cfg.resolution;
    displayName = cfg.displayName || cfg.name;
  } else {
    const tier = tierFor(coins);
    if (tier) resolution = tier.resolution;
    else if (settings.otherGifts.enabled) resolution = settings.otherGifts.resolution;
    displayName = cat?.name || VI_NAMES[g.giftName.trim().toLowerCase()] || g.giftName;
  }

  giftLog.unshift({
    time: Date.now(),
    nickname: g.nickname,
    giftName: g.giftName,
    displayName: displayName !== g.giftName ? displayName : '',
    coins,
    count: g.count,
    used: resolution !== null,
    test: !!g.test,
  });
  giftLog.length = Math.min(giftLog.length, 50);
  broadcast({ type: 'giftlog', giftLog });

  if (resolution === null) return;
  broadcast({
    type: 'turn',
    turn: {
      id: g.userId + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      uniqueId: g.uniqueId,
      nickname: g.nickname || g.uniqueId,
      avatar: g.avatar ? '/img?u=' + encodeURIComponent(g.avatar) : '',
      giftName: cfg ? cfg.name : g.giftName,
      displayName,
      emoji: cfg ? cfg.emoji : '🎁',
      giftIcon: g.giftIcon ? '/img?u=' + encodeURIComponent(g.giftIcon) : '',
      count: g.count,
      resolution,
      test: !!g.test,
    },
  });
}

// ---------- Kết nối TikTok ----------
let connection = null;
let wantConnected = false;
let retryTimer = null;
let status = { state: 'idle', text: 'Chưa kết nối' };
function setStatus(state, text) {
  status = { state, text };
  console.log('[TikTok]', text);
  broadcast({ type: 'status', status });
}

function firstUrl(img) {
  return img?.url?.[0] || img?.urlList?.[0] || '';
}

async function disconnectTikTok(text) {
  clearTimeout(retryTimer);
  const c = connection;
  connection = null;
  if (c) {
    c.removeAllListeners();
    try { await c.disconnect(); } catch {}
  }
  if (text) setStatus('idle', text);
}

function scheduleRetry(sec) {
  clearTimeout(retryTimer);
  if (!wantConnected) return;
  retryTimer = setTimeout(connectTikTok, sec * 1000);
}

async function connectTikTok() {
  await disconnectTikTok();
  if (!settings.username) return setStatus('error', 'Chưa nhập tên TikTok (username)');
  setStatus('connecting', `Đang kết nối @${settings.username}…`);

  // Kết nối với ngôn ngữ tiếng Việt để TikTok gửi tên quà tiếng Việt (nếu TikTok hỗ trợ)
  const presets = getRandomPresets();
  presets.location = { lang_country: 'vi-VN', lang: 'vi', country: 'VN', tz_name: 'Asia/Ho_Chi_Minh' };
  const opts = { enableExtendedGiftInfo: true, clientPresets: presets };
  if (settings.apiKey) opts.apiKey = settings.apiKey;
  const c = new TikTokLiveConnection(settings.username, opts);
  connection = c;

  c.on(WebcastEvent.GIFT, (data) => {
    try {
      const d = data.giftDetails || {};
      // Quà combo đang chạy chuỗi: đợi tới khi kết thúc chuỗi → tính 1 lượt
      if (d.giftType === 1 && !data.repeatEnd) return;
      const u = data.user || {};
      const giftName = d.giftName || data.extendedGiftInfo?.name || String(data.giftId);
      const icon = firstUrl(d.giftImage) || firstUrl(d.icon);
      if (icon) giftIcons[giftName.toLowerCase()] = '/img?u=' + encodeURIComponent(icon);
      handleGift({
        userId: String(u.userId || u.uniqueId || ''),
        uniqueId: u.uniqueId || '',
        nickname: u.nickname || u.uniqueId || 'Ẩn danh',
        avatar: firstUrl(u.profilePictureLarge) || firstUrl(u.profilePictureMedium) || firstUrl(u.profilePicture),
        giftName,
        giftIcon: icon,
        coins: d.diamondCount || data.extendedGiftInfo?.diamond_count || 0,
        count: data.repeatCount || 1,
      });
    } catch (e) {
      console.error('Lỗi xử lý quà:', e);
    }
  });

  c.on(ControlEvent.DISCONNECTED, () => {
    if (connection !== c) return;
    setStatus('connecting', 'Mất kết nối, thử lại sau 10 giây…');
    scheduleRetry(10);
  });
  c.on(WebcastEvent.STREAM_END, () => {
    if (connection !== c) return;
    setStatus('idle', 'Buổi LIVE đã kết thúc. Sẽ thử kết nối lại sau 30 giây…');
    scheduleRetry(30);
  });
  c.on(ControlEvent.ERROR, (e) => console.error('[TikTok] lỗi:', e?.message || e));

  try {
    const state = await c.connect();
    if (connection !== c) return;
    setStatus('connected', `Đã kết nối @${settings.username} (phòng ${state.roomId})`);
  } catch (e) {
    if (connection !== c) return;
    const msg = String(e?.message || e);
    const offline = /offline|not live|UserOffline/i.test(msg + (e?.name || ''));
    const noRoom = /Room ID/i.test(msg);
    setStatus('error', offline
      ? `@${settings.username} chưa phát LIVE. Thử lại sau 15 giây…`
      : noRoom
        ? `Không tìm thấy phòng LIVE của @${settings.username} (sai tên, chưa live, hoặc TikTok tạm chặn). Thử lại sau 20 giây…`
        : `Không kết nối được: ${msg.split('\n')[0].slice(0, 160)}. Thử lại sau 20 giây…`);
    scheduleRetry(offline ? 15 : 20);
  }
}

server.listen(PORT, () => {
  console.log('');
  console.log('  Game "ĐÂY LÀ AI?" đang chạy');
  console.log(`  Màn hình game (thêm vào TikTok LIVE Studio): http://localhost:${PORT}/`);
  console.log(`  Trang cài đặt:                               http://localhost:${PORT}/settings.html`);
  console.log('');
});
