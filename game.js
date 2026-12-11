'use strict';
/* Kebun Ajaib Berkelana — versi awal yang bisa dimainkan
   Grafik: "Zelda-like tilesets and sprites" (ArMM1998) & "Farming crops 16x16" (josehzz), OpenGameArt, CC0. */
const VERSION = 1, VERSION_DATE = '12 Des 2026';
const SAVE_KEY = 'kebunAjaib.save.v1', PREF_KEY = 'kebunAjaib.pref.v1';
const TS = 16;
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Aset ---------- */
const IMG = {};
function loadImg(n, src) { return new Promise(r => { const i = new Image(); i.onload = () => { IMG[n] = i; r(); }; i.onerror = () => r(); i.src = src; }); }

/* ---------- Data ---------- */
const SEASONS = ['Semi', 'Panas', 'Gugur', 'Dingin'];
const CROPS = {
  lobak: { n: 'Lobak', idx: 0, days: 4, seasons: [0, 3], buy: 10, sell: 25, reg: 'hijau' },
  timun: { n: 'Timun', idx: 2, days: 5, seasons: [1], buy: 15, sell: 40, reg: 'hijau' },
  tomat: { n: 'Tomat', idx: 4, days: 6, seasons: [0, 1], buy: 20, sell: 45, regrow: 3, reg: 'hijau' },
  melon: { n: 'Melon', idx: 5, days: 7, seasons: [0, 1, 2, 3], buy: 35, sell: 90, reg: 'gurun' },
  terong: { n: 'Terong', idx: 6, days: 6, seasons: [2], buy: 20, sell: 50, regrow: 3, reg: 'hijau' },
  nanas: { n: 'Nanas', idx: 8, days: 8, seasons: [0, 1, 2, 3], buy: 40, sell: 110, reg: 'gurun' },
  gandum: { n: 'Gandum', idx: 10, days: 4, seasons: [2], buy: 10, sell: 25, reg: 'hijau' },
  stroberi: { n: 'Stroberi', idx: 12, days: 7, seasons: [0], buy: 30, sell: 70, regrow: 4, reg: 'hijau' },
  singkong: { n: 'Singkong', idx: 13, days: 6, seasons: [0, 1, 2, 3], buy: 20, sell: 55, reg: 'gurun' },
  kentang: { n: 'Kentang', idx: 14, days: 5, seasons: [0, 2], buy: 15, sell: 35, reg: 'hijau' },
  kopi: { n: 'Kopi', idx: 15, days: 9, seasons: [0, 1, 2, 3], buy: 50, sell: 130, regrow: 4, reg: 'gurun' },
  jagung: { n: 'Jagung', idx: 18, days: 8, seasons: [1, 2], buy: 25, sell: 60, regrow: 4, reg: 'hijau' },
  bunga: { n: 'Bunga Matahari', idx: 19, days: 6, seasons: [1, 2], buy: 20, sell: 50, reg: 'hijau' },
};
const ALMANAK = ['lobak', 'mawar', 'timun', 'tulip', 'tomat', 'melon', 'terong', 'lemon', 'nanas', 'padi', 'gandum', 'anggur', 'stroberi', 'singkong', 'kentang', 'kopi', 'jeruk', 'alpukat', 'jagung', 'bunga'];
const LOCKED_NAMES = { mawar: 'Mawar', tulip: 'Tulip', lemon: 'Lemon', padi: 'Padi', anggur: 'Anggur', jeruk: 'Jeruk', alpukat: 'Alpukat' };
const LOCKED_IDX = { mawar: 1, tulip: 3, lemon: 7, padi: 9, anggur: 11, jeruk: 16, alpukat: 17 };
const NPCS = {
  sari: { n: 'Bu Sari', role: 'Pedagang Gurun', f: 0 }, darto: { n: 'Pak Darto', role: 'Pengelana', f: 1 },
  nadia: { n: 'Nadia', role: 'Penjual bibit', f: 2 }, laras: { n: 'Laras', role: 'Tetangga', f: 3 }, kromo: { n: 'Mbah Kromo', role: 'Tukang gerobak', f: 4 },
};
const REGIONS = {
  hijau: { n: 'Desa Hijau', rain: [0.22, 0.15, 0.3, 0.2] },
  gurun: { n: 'Gurun Pasir', rain: [0.05, 0.03, 0.06, 0.05] },
};
const THEMES = [
  ['Perkamen', '#f3e3c0', '#3b2414', '#c8955a', '#3b2414', '#f7c948', '#e2c896', '#ead2a4'],
  ['Kayu Tua', '#e9d3ab', '#2c1a10', '#a0703c', '#2c1a10', '#e0a040', '#d8bc8c', '#dcc29a'],
  ['Daun Muda', '#e6f2d0', '#2f4a1e', '#8cb35a', '#24381a', '#b8e070', '#cfe3a8', '#d8ebb8'],
  ['Hutan', '#d9e6c8', '#1f3a24', '#5f8a4a', '#1c3020', '#9fd06a', '#bfd4a6', '#c8dcb0'],
  ['Laut', '#dcecf4', '#1c3a52', '#6a9ec0', '#18324a', '#7cc4f2', '#bcd8ea', '#c8e0ee'],
  ['Senja', '#f6dfc8', '#4a2418', '#d08a5a', '#3e1f14', '#f2a05a', '#ecc8a8', '#f0d2b6'],
  ['Sakura', '#fae6ec', '#5a2438', '#e09ab0', '#4a1e30', '#f6a6c0', '#f0cdd8', '#f4d8e0'],
  ['Lavender', '#ece4f6', '#3a2a5a', '#a690d0', '#30244a', '#c8a8f2', '#d8cdea', '#e0d6f0'],
  ['Gurun', '#f6e6c6', '#5a3a1a', '#d4a35e', '#4a3014', '#f2c060', '#ecd2a2', '#f0dbb4'],
  ['Salju', '#eef4fa', '#2a3a4e', '#9fb8d4', '#22303e', '#a8d8f8', '#d6e2ee', '#e0e8f2'],
  ['Rawa Malam', '#d6e2dc', '#14302a', '#4f8a7a', '#102822', '#7ce0c8', '#b6ccc4', '#c4d6cf'],
  ['Madu', '#fbe9b8', '#4a3008', '#e0a830', '#3e2806', '#ffd25a', '#f2d68c', '#f6dea0'],
  ['Jeruk', '#fde2c4', '#5a2a08', '#f08a3a', '#4a2206', '#ffb060', '#f4c89c', '#f8d4ae'],
  ['Tomat', '#fbdcd4', '#5a1a14', '#e5533d', '#4a1610', '#ff8a6a', '#f2bcb0', '#f6c8be'],
  ['Mint', '#dff6ec', '#1a4a3a', '#6ac0a0', '#163e30', '#8af0c8', '#bfe6d6', '#cceee0'],
  ['Langit', '#e2eefc', '#1e3a6a', '#7aa0e0', '#1a3058', '#9cc4ff', '#c4d6f4', '#d0e0f8'],
  ['Batu', '#e6e6e2', '#2e2e2c', '#9a9a92', '#262624', '#d8c870', '#cfcfc8', '#dadad4'],
  ['Kopi', '#eadccb', '#3a2416', '#9a6a46', '#2e1c10', '#d0a060', '#d6c2a8', '#dfcdb6'],
  ['Anggur', '#efdcef', '#4a1a4a', '#b070b0', '#3c143c', '#e09ae0', '#dcc0dc', '#e6cfe6'],
  ['Zaitun', '#e6e8cc', '#3a3e14', '#9aa050', '#30340e', '#d0d860', '#d0d4aa', '#dadeb8'],
  ['Pelangi', '#fff4d6', '#3b2414', '#e5533d', '#3b2414', '#5cc24a', '#f2e0b4', '#f8e8c4'],
  ['Kabut', '#e4e8ea', '#34404a', '#8c9aa6', '#2a343c', '#b8c8d6', '#d0d6da', '#dadfe2'],
  ['Matahari', '#fff0c8', '#5a3000', '#f2b830', '#4a2800', '#ffd84a', '#f8dc98', '#fae4ac'],
  ['Malam', '#2e2a3e', '#0e0c16', '#5a5080', '#f0ecff', '#f7c948', '#403a56', '#38334c'],
];

/* ---------- Status ---------- */
let S = null; // state tersimpan
let pref = { theme: 0 };
try { pref = Object.assign(pref, JSON.parse(localStorage.getItem(PREF_KEY) || '{}')); } catch (e) { }
function newState() {
  return {
    v: VERSION, day: 1, season: 0, year: 1, min: 360, coins: 150, energy: 100, maxE: 100, region: 'hijau',
    px: 9, py: 9, dir: 0, sel: 0, can: 10, earned: 0,
    inv: { s_lobak: 6, s_tomat: 3 }, ship: {}, found: {},
    plots: { hijau: {}, gurun: {} }, weather: 'cerah',
    hearts: { sari: 0, darto: 0, nadia: 0, laras: 0, kromo: 0 }, talked: {},
    orders: [], soldToday: {}, bargained: {}, unlockGurun: false, tut: 0, demand: {},
  };
}
function save() { if (!S || !S.started) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } }
let saveT = 0; function saveSoon() { clearTimeout(saveT); saveT = setTimeout(save, 300); }
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v) return migrate(s); } catch (e) { } return null; }
function migrate(s) { const b = newState(); for (const k in b) if (!(k in s)) s[k] = b[k]; return s; }
function savePref() { try { localStorage.setItem(PREF_KEY, JSON.stringify(pref)); } catch (e) { } }

/* ---------- Kanvas & ikon ---------- */
const cv = $('cv'), ctx = cv.getContext('2d');
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
function cropIcon(key, sizeCanvas) {
  const [c, x] = mk(16, 16);
  const idx = CROPS[key] ? CROPS[key].idx : LOCKED_IDX[key];
  if (idx == null || !IMG.crops) return c;
  x.drawImage(IMG.crops, (idx & 1) * 96, (idx >> 1) * 16, 16, 16, 0, 0, 16, 16); return c;
}
function seedIcon(key) {
  const [c, x] = mk(16, 16);
  x.fillStyle = '#8a5a36'; x.fillRect(3, 4, 10, 11); x.fillStyle = '#e9dfc4'; x.fillRect(4, 5, 8, 9); x.fillStyle = '#c9b48a'; x.fillRect(4, 3, 8, 2);
  if (IMG.crops) { const idx = CROPS[key].idx; x.drawImage(IMG.crops, (idx & 1) * 96, (idx >> 1) * 16, 16, 16, 5, 7, 7, 7); }
  return c;
}
function pixIcon(rows, pal) {
  const [c, x] = mk(rows[0].length, rows.length);
  rows.forEach((r, y) => [...r].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i, y, 1, 1); } }));
  return c;
}
const ICON_HOE = () => pixIcon(['......kk', '.....kk.', '....kk..', '...kk...', '..kk....', 'gg......', 'ggg.....', '........'], { k: '#8a5a36', g: '#9aa3ad' });
const ICON_CAN = () => pixIcon(['........', '..bbbb..', '.b....bb', 'bBBBBBb.', 'bBWBBBb.', 'bBBBBBb.', '.bbbbb..', '........'], { b: '#3c6fa8', B: '#5b9be0', W: '#bfe3ff' });
const ICON_HAND = () => pixIcon(['..k.k...', '.kSkSk..', '.kSkSkk.', '.kSSSSk.', 'kSSSSSk.', 'kSSSSk..', '.kSSk...', '..kk....'], { k: '#5a3a1a', S: '#f1c27d' });
function iconURL(c) { return c.toDataURL(); }
function setCssIcons() {
  const bag = pixIcon(['..kkkk..', '.k....k.', 'kkkkkkkk', 'kBBBBBBk', 'kBByyBBk', 'kBBBBBBk', 'kBBBBBBk', 'kkkkkkkk'], { k: '#5a3a1a', B: '#b07a4f', y: '#f7c948' });
  const ord = pixIcon(['kkkkkkkk', 'kPPPPPPk', 'kPkkkkPk', 'kPPPPPPk', 'kPkkkPPk', 'kPPPPPPk', 'kPkkPPPk', 'kkkkkkkk'], { k: '#5a3a1a', P: '#f3e3c0' });
  const book = pixIcon(['.kkkkkk.', 'kGGGGGGk', 'kGPPPPGk', 'kGPPPPGk', 'kGPPPPGk', 'kGGGGGGk', 'kGGGGGGk', '.kkkkkk.'], { k: '#2f4a1e', G: '#5c9a3a', P: '#f3e3c0' });
  const menu = pixIcon(['........', 'kkkkkkkk', '........', '........', 'kkkkkkkk', '........', '........', 'kkkkkkkk'], { k: '#3b2414' });
  const css = `.ico-bag{background-image:url(${iconURL(bag)})}.ico-order{background-image:url(${iconURL(ord)})}.ico-book{background-image:url(${iconURL(book)})}.ico-menu{background-image:url(${iconURL(menu)})}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
}

/* ---------- Peta ---------- */
function hash(x, y, s = 1) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
const MAPS = {};
function addObj(m, o) { m.objs.push(o); if (o.solid) for (const [sx, sy] of o.solid) m.solid[sy * m.w + sx] = 1; }
function rectTiles(x, y, w, h) { const a = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) a.push([x + i, y + j]); return a; }
function buildHijau() {
  const m = { id: 'hijau', w: 32, h: 22, ground: [], solid: new Uint8Array(32 * 22), objs: [], farm: { x: 12, y: 4, w: 10, h: 6 }, road: 13, sandy: false };
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const r = hash(x, y); m.ground.push(r < .55 ? 0 : r < .8 ? 1 : 2); }
  // tepi peta
  for (let x = 0; x < m.w; x++) { m.solid[x] = 1; m.solid[(m.h - 1) * m.w + x] = 1; }
  for (let y = 0; y < m.h; y++) { m.solid[y * m.w] = 1; m.solid[y * m.w + m.w - 1] = 1; }
  addObj(m, { t: 'house', x: 3, y: 3, w: 5, h: 5, solid: rectTiles(3, 3, 5, 5), use: 'sleep', label: 'Rumah' });
  addObj(m, { t: 'box', x: 9, y: 7, w: 1, h: 1, solid: [[9, 7]], use: 'ship', label: 'Kotak Kirim' });
  addObj(m, { t: 'pond', x: 25, y: 4, w: 3, h: 3, solid: rectTiles(25, 4, 3, 3), use: 'refill', label: 'Kolam' });
  addObj(m, { t: 'board', x: 10, y: 11, w: 2, h: 2, solid: [[10, 12], [11, 12]], use: 'orders', label: 'Papan Pesanan' });
  addObj(m, { t: 'stall', x: 19, y: 15, w: 6, h: 5, solid: rectTiles(19, 15, 6, 4), use: 'shop', label: 'Toko Bibit' });
  addObj(m, { t: 'npc', who: 'nadia', x: 21, y: 18, w: 1, h: 1, solid: [[21, 18]], use: 'talk' });
  addObj(m, { t: 'npc', who: 'laras', x: 15, y: 12, w: 1, h: 1, solid: [[15, 12]], use: 'talk' });
  addObj(m, { t: 'cart', x: 28, y: 11, w: 3, h: 2, solid: [[28, 12], [29, 12], [30, 12]], use: 'travel', label: 'Gerobak' });
  for (let x = 12; x < 22; x++) if (x !== 16 && x !== 17) addObj(m, { t: 'fence', x, y: 10, w: 1, h: 1, solid: [[x, 10]] });
  for (const [x, y] of [[1, 0], [9, 0], [14, 0], [19, 0], [1, 9], [0, 15], [3, 17], [9, 17], [14, 17], [28, 15], [28, 0], [22, 1]]) addObj(m, { t: 'tree', x, y, w: 2, h: 2, solid: [[x, y + 1], [x + 1, y + 1]] });
  for (const [x, y] of [[8, 4], [23, 8], [12, 18], [26, 18], [6, 10], [16, 16]]) addObj(m, { t: 'bush', x, y, w: 1, h: 1, solid: [[x, y]] });
  m.flowers = [[2, 10], [7, 11], [24, 11], [13, 16], [5, 19], [27, 9], [18, 2], [10, 2]];
  return m;
}
function buildGurun() {
  const m = { id: 'gurun', w: 28, h: 20, ground: [], solid: new Uint8Array(28 * 20), objs: [], farm: { x: 6, y: 4, w: 8, h: 5 }, road: 12, sandy: true };
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const r = hash(x, y, 7); m.ground.push(r < .5 ? 0 : r < .8 ? 1 : 2); }
  for (let x = 0; x < m.w; x++) { m.solid[x] = 1; m.solid[(m.h - 1) * m.w + x] = 1; }
  for (let y = 0; y < m.h; y++) { m.solid[y * m.w] = 1; m.solid[y * m.w + m.w - 1] = 1; }
  addObj(m, { t: 'well', x: 16, y: 4, w: 3, h: 3, solid: rectTiles(16, 4, 3, 3), use: 'well', label: 'Sumur' });
  addObj(m, { t: 'stall', x: 18, y: 14, w: 6, h: 5, solid: rectTiles(18, 14, 6, 4), use: 'market', label: 'Pasar Gurun' });
  addObj(m, { t: 'npc', who: 'sari', x: 20, y: 17, w: 1, h: 1, solid: [[20, 17]], use: 'talk' });
  addObj(m, { t: 'npc', who: 'darto', x: 11, y: 14, w: 1, h: 1, solid: [[11, 14]], use: 'talk' });
  addObj(m, { t: 'cart', x: 1, y: 10, w: 3, h: 2, solid: [[1, 11], [2, 11], [3, 11]], use: 'travel', label: 'Gerobak' });
  addObj(m, { t: 'tent', x: 5, y: 14, w: 2, h: 2, solid: [[5, 15], [6, 15]], use: 'sleep', label: 'Tenda' });
  for (const [x, y] of [[3, 2], [21, 2], [25, 7], [15, 16], [8, 17], [25, 16], [2, 6], [13, 9]]) addObj(m, { t: 'cactus', x, y, w: 1, h: 1, solid: [[x, y]] });
  for (const [x, y] of [[22, 4], [10, 0], [1, 16]]) addObj(m, { t: 'olive', x, y, w: 2, h: 2, solid: [[x, y + 1], [x + 1, y + 1]] });
  m.flowers = [];
  return m;
}

/* ---------- Sprite tiles ---------- */
const OW = (c, r) => [c * 16, r * 16];
const GRASS = [OW(0, 0), OW(0, 9), OW(0, 10)];
const ROAD = [OW(13, 15), OW(14, 15), OW(13, 16), OW(14, 16)];
let soilC = {};
function soilTile(wet, sandy) {
  const k = (wet ? 1 : 0) + (sandy ? 2 : 0); if (soilC[k]) return soilC[k];
  const [c, x] = mk(16, 16);
  const base = sandy ? (wet ? '#9a6a3e' : '#c08a52') : (wet ? '#5e3a24' : '#8b5a3c');
  const dk = sandy ? (wet ? '#7a5230' : '#9a6a3e') : (wet ? '#462a1a' : '#6b4030');
  const hi = sandy ? (wet ? '#b07e4c' : '#d6a46a') : (wet ? '#74492e' : '#a8714a');
  x.fillStyle = base; x.fillRect(0, 0, 16, 16);
  for (const yy of [3, 8, 13]) { x.fillStyle = dk; x.fillRect(0, yy, 16, 1); x.fillStyle = hi; x.fillRect(0, yy - 1, 16, 1); }
  x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 15, 16, 1); x.fillRect(15, 0, 1, 16);
  return soilC[k] = c;
}

/* ---------- Kamera & gambar ---------- */
let SC = 3, vw = 0, vh = 0, dpr = 1, camX = 0, camY = 0;
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  vw = window.innerWidth; vh = window.innerHeight;
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  const tilesV = vw < 600 ? 13 : 12;
  SC = Math.max(2, Math.round(Math.min(cv.height / (tilesV * TS), cv.width / (14 * TS))), Math.ceil(cv.height / (20 * TS)), Math.ceil(cv.width / (28 * TS)));
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize);
const P = { x: 9, y: 9, rx: 9, ry: 9, dir: 0, path: [], step: 0, moving: false, anim: 0, after: null };
let homeCam = { t: 0 };
function draw(ts) {
  const m = MAPS[S ? S.region : 'hijau'];
  if (!m) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = m.sandy ? '#e6bf7a' : '#3c9a3f'; ctx.fillRect(0, 0, cv.width, cv.height);
  const viewW = cv.width / SC, viewH = cv.height / SC;
  let cx, cy;
  if (screen === 'home') { homeCam.t += 0.15; cx = m.w * 8 + Math.sin(homeCam.t / 60) * 60; cy = m.h * 8; }
  else { cx = P.rx * TS + 8; cy = P.ry * TS + 8; }
  camX = clamp(cx - viewW / 2, 0, Math.max(0, m.w * TS - viewW)); camY = clamp(cy - viewH / 2, 0, Math.max(0, m.h * TS - viewH));
  if (m.w * TS < viewW) camX = (m.w * TS - viewW) / 2; if (m.h * TS < viewH) camY = (m.h * TS - viewH) / 2;
  ctx.setTransform(SC, 0, 0, SC, -Math.round(camX * SC), -Math.round(camY * SC));
  const x0 = Math.max(0, Math.floor(camX / TS)), y0 = Math.max(0, Math.floor(camY / TS)), x1 = Math.min(m.w, Math.ceil((camX + viewW) / TS) + 1), y1 = Math.min(m.h, Math.ceil((camY + viewH) / TS) + 1);
  const ow = IMG.ow, ex = IMG.extra;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const g = m.ground[y * m.w + x];
    if (m.sandy) ctx.drawImage(ex, g * 16, 0, 16, 16, x * 16, y * 16, 16, 16);
    else { const s = GRASS[g]; ctx.drawImage(ow, s[0], s[1], 16, 16, x * 16, y * 16, 16, 16); }
    if (y === m.road || y === m.road + 1) { const r = ROAD[(y - m.road) * 2 + (x & 1)]; ctx.drawImage(ow, r[0], r[1], 16, 16, x * 16, y * 16, 16, 16); }
  }
  for (const [fx, fy] of m.flowers) ctx.drawImage(ow, 0, 128, 16, 16, fx * 16, fy * 16, 16, 16);
  // tanda area ladang
  { const f = m.farm; ctx.fillStyle = m.sandy ? 'rgba(120,70,30,.16)' : 'rgba(40,60,20,.18)'; ctx.fillRect(f.x * 16, f.y * 16, f.w * 16, f.h * 16);
    ctx.fillStyle = m.sandy ? '#8a5a2a' : '#6b4a2f'; for (const [px, py] of [[f.x, f.y], [f.x + f.w, f.y], [f.x, f.y + f.h], [f.x + f.w, f.y + f.h]]) ctx.fillRect(px * 16 - 2, py * 16 - 4, 3, 6); }
  // ladang
  const plots = S ? S.plots[m.id] : {};
  for (const k in plots) {
    const p = plots[k]; const [x, y] = k.split(',').map(Number);
    ctx.drawImage(soilTile(p.wet, m.sandy), x * 16, y * 16);
  }
  // benda + tanaman + pemain diurutkan per y
  const list = [];
  for (const o of m.objs) list.push({ y: o.y + o.h - .5 + (o.t === 'house' ? 0 : 0), o });
  for (const k in plots) { const p = plots[k]; if (p.crop) { const [x, y] = k.split(',').map(Number); list.push({ y: y + .4, crop: p, x, cy: y }); } }
  list.push({ y: P.ry + .6, player: true });
  list.sort((a, b) => a.y - b.y);
  for (const it of list) {
    if (it.player) drawPlayer();
    else if (it.crop) drawCrop(it.crop, it.x, it.cy);
    else drawObj(it.o, ts);
  }
  // tanda pilihan
  if (hoverTile && screen === 'game') { ctx.strokeStyle = 'rgba(255,241,201,.9)'; ctx.lineWidth = 1; ctx.strokeRect(hoverTile[0] * 16 + .5, hoverTile[1] * 16 + .5, 15, 15); }
  // cahaya waktu
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (S && screen !== 'home') {
    const t = S.min;
    let a = 0, col = '20,20,60';
    if (t >= 1080) { a = Math.min(.5, (t - 1080) / 240 * .5); }
    if (t >= 1020 && t < 1140) { ctx.fillStyle = `rgba(255,140,60,${.12 * (1 - Math.abs(t - 1080) / 60)})`; ctx.fillRect(0, 0, cv.width, cv.height); }
    if (S.weather === 'hujan') a = Math.max(a, .18);
    if (a > 0) { ctx.fillStyle = `rgba(${col},${a})`; ctx.fillRect(0, 0, cv.width, cv.height); }
  }
}
function drawObj(o, ts) {
  const ow = IMG.ow, ex = IMG.extra;
  const X = o.x * 16, Y = o.y * 16;
  switch (o.t) {
    case 'house': ctx.drawImage(ow, 96, 0, 80, 80, X, Y, 80, 80); break;
    case 'box': ctx.drawImage(IMG.obj, 0, 0, 16, 16, X, Y, 16, 16); break;
    case 'pond': ctx.drawImage(ow, 32, 96, 48, 48, X, Y, 48, 48); break;
    case 'well': ctx.drawImage(ow, 32, 96, 48, 48, X, Y, 48, 48); ctx.fillStyle = '#7a5032'; ctx.fillRect(X, Y - 2, 48, 3); ctx.fillRect(X, Y + 46, 48, 3); break;
    case 'board': ctx.drawImage(ow, 91, 103, 26, 33, X + 3, Y - 1, 26, 33); break;
    case 'stall': ctx.drawImage(ow, 288, 352, 96, 96, X, Y - 16, 96, 96); ctx.drawImage(ow, 384, 320, 96, 32, X, Y + 50, 96, 32); break;
    case 'npc': { const f = NPCS[o.who].f; ctx.drawImage(IMG.npc, f * 16, 0, 16, 32, X, Y - 16, 16, 32); if (S && !S.talked[o.who]) { ctx.fillStyle = '#f7c948'; ctx.fillRect(X + 6, Y - 22 + Math.sin(ts / 200) * 1.5, 4, 4); } break; }
    case 'cart': ctx.drawImage(ex, 96, 0, 64, 40, X - 2, Y - 8, 64, 40); break;
    case 'tent': ctx.fillStyle = '#5a3a20'; ctx.fillRect(X + 2, Y + 30, 28, 2); ctx.fillStyle = '#c08a52'; ctx.beginPath(); ctx.moveTo(X + 16, Y + 2); ctx.lineTo(X + 31, Y + 31); ctx.lineTo(X + 1, Y + 31); ctx.fill(); ctx.fillStyle = '#e6bf7a'; ctx.beginPath(); ctx.moveTo(X + 16, Y + 2); ctx.lineTo(X + 31, Y + 31); ctx.lineTo(X + 22, Y + 31); ctx.fill(); ctx.fillStyle = '#3a2410'; ctx.beginPath(); ctx.moveTo(X + 16, Y + 16); ctx.lineTo(X + 21, Y + 31); ctx.lineTo(X + 11, Y + 31); ctx.fill(); break;
    case 'fence': ctx.drawImage(ow, 64, 272, 16, 16, X, Y, 16, 16); break;
    case 'tree': ctx.drawImage(ow, 80, 256, 32, 32, X, Y, 32, 32); break;
    case 'bush': ctx.drawImage(ow, 32, 224, 16, 16, X, Y, 16, 16); break;
    case 'cactus': ctx.drawImage(ex, 48, 0, 16, 20, X, Y - 4, 16, 20); break;
    case 'olive': ctx.drawImage(ex, 64, 0, 32, 32, X, Y, 32, 32); break;
  }
}
function cropStage(p) { const c = CROPS[p.crop]; if (p.dead) return -1; if (p.grow >= c.days) return 4; return Math.min(3, Math.floor(p.grow / c.days * 4)); }
function drawCrop(p, x, y) {
  const c = CROPS[p.crop]; if (!c) return;
  if (p.dead) { ctx.fillStyle = '#6b5a3a'; ctx.fillRect(x * 16 + 6, y * 16 + 6, 4, 8); ctx.fillRect(x * 16 + 4, y * 16 + 6, 8, 2); return; }
  const st = cropStage(p); const col = (c.idx & 1) * 6 + 5 - st; const row = c.idx >> 1;
  ctx.drawImage(IMG.crops, col * 16, row * 16, 16, 16, x * 16, y * 16 - 4, 16, 16);
  if (st === 4) { ctx.fillStyle = '#fff1c9'; ctx.fillRect(x * 16 + 13, y * 16 - 6, 2, 2); }
}
function drawPlayer() {
  const dirRow = [0, 1, 2, 3][P.dir];
  const fr = P.moving ? Math.floor(P.anim / 8) % 4 : 0;
  ctx.drawImage(IMG.ch, fr * 16, dirRow * 32, 16, 32, P.rx * 16, P.ry * 16 - 18, 16, 32);
}

/* ---------- Input & gerak ---------- */
let hoverTile = null, screen = 'home';
function tileAt(ev) {
  const r = cv.getBoundingClientRect();
  const x = (ev.clientX - r.left) * dpr / SC + camX, y = (ev.clientY - r.top) * dpr / SC + camY;
  return [Math.floor(x / 16), Math.floor(y / 16)];
}
cv.addEventListener('pointerup', ev => {
  if (screen !== 'game' || panelOpen()) return;
  const [tx, ty] = tileAt(ev); hoverTile = [tx, ty];
  onTap(tx, ty);
});
function isSolid(m, x, y) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return true; return m.solid[y * m.w + x] === 1; }
function bfs(m, sx, sy, goals) {
  const key = (x, y) => y * m.w + x; const prev = new Int32Array(m.w * m.h).fill(-2); const q = [[sx, sy]]; prev[key(sx, sy)] = -1;
  const goalSet = new Set(goals.map(([x, y]) => key(x, y)));
  while (q.length) {
    const [x, y] = q.shift(); if (goalSet.has(key(x, y))) { const path = []; let k = key(x, y); while (k !== -1) { path.push([k % m.w, Math.floor(k / m.w)]); k = prev[k]; } path.reverse(); path.shift(); return path; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (isSolid(m, nx, ny) || prev[key(nx, ny)] !== -2) continue; prev[key(nx, ny)] = key(x, y); q.push([nx, ny]); }
  }
  return null;
}
function objAt(m, x, y) { return m.objs.find(o => o.use && x >= o.x && x < o.x + o.w && y >= o.y - (o.t === 'npc' ? 1 : 0) && y < o.y + o.h); }
function adjTiles(o) { const a = []; for (let i = o.x - 1; i <= o.x + o.w; i++) for (let j = o.y - 1; j <= o.y + o.h; j++) { if (i >= o.x && i < o.x + o.w && j >= o.y && j < o.y + o.h) continue; if ((i < o.x || i >= o.x + o.w) && (j < o.y || j >= o.y + o.h)) continue; a.push([i, j]); } return a; }
function inFarm(m, x, y) { const f = m.farm; return x >= f.x && x < f.x + f.w && y >= f.y && y < f.y + f.h; }
function goTo(goals, after) {
  const m = MAPS[S.region];
  const g = goals.filter(([x, y]) => !isSolid(m, x, y));
  if (g.some(([x, y]) => x === P.x && y === P.y)) { P.path = []; after && after(); return true; }
  const path = bfs(m, P.x, P.y, g);
  if (!path) { toast('Tidak bisa ke sana.'); return false; }
  P.path = path; P.after = after; return true;
}
function face(tx, ty) { const dx = tx - P.x, dy = ty - P.y; if (Math.abs(dx) > Math.abs(dy)) P.dir = dx > 0 ? 1 : 3; else if (dy !== 0) P.dir = dy > 0 ? 0 : 2; }
function onTap(tx, ty) {
  const m = MAPS[S.region];
  const o = objAt(m, tx, ty);
  if (o) { goTo(adjTiles(o), () => { face(o.x + Math.floor(o.w / 2), o.y + o.h - 1); useObj(o); }); return; }
  if (inFarm(m, tx, ty)) {
    const goals = [[tx, ty + 1], [tx, ty - 1], [tx - 1, ty], [tx + 1, ty], [tx, ty]];
    goTo(goals, () => { face(tx, ty); farmAct(tx, ty); }); return;
  }
  if (!isSolid(m, tx, ty)) goTo([[tx, ty]], null);
}
function update(dt) {
  if (screen !== 'game' || panelOpen()) { P.moving = false; return; }
  // gerak
  if (P.path.length) {
    const [nx, ny] = P.path[0]; P.moving = true; P.anim += dt / 16;
    face(nx, ny);
    const sp = dt / 150; const dx = nx - P.rx, dy = ny - P.ry; const d = Math.hypot(dx, dy);
    if (d <= sp) { P.rx = nx; P.ry = ny; P.x = nx; P.y = ny; P.path.shift(); if (!P.path.length) { P.moving = false; S.px = P.x; S.py = P.y; saveSoon(); const a = P.after; P.after = null; a && a(); } }
    else { P.rx += dx / d * sp; P.ry += dy / d * sp; }
  } else P.moving = false;
  // waktu
  clockAcc += dt;
  while (clockAcc >= 600) { clockAcc -= 600; S.min += 1; if (S.min % 10 === 0) updateHUD(); if (S.min >= 1440) { passOut(); break; } }
}
let clockAcc = 0;
document.addEventListener('keydown', ev => {
  if (screen !== 'game' || panelOpen()) return;
  const k = ev.key; const d = { ArrowDown: [0, 1], s: [0, 1], ArrowUp: [0, -1], w: [0, -1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] }[k];
  if (d) { ev.preventDefault(); if (!P.path.length) { const nx = P.x + d[0], ny = P.y + d[1]; face(nx, ny); if (!isSolid(MAPS[S.region], nx, ny)) P.path = [[nx, ny]]; } return; }
  if (k === ' ' || k === 'Enter') { ev.preventDefault(); const f = [[0, 1], [1, 0], [0, -1], [-1, 0]][P.dir]; onTap(P.x + f[0], P.y + f[1]); }
  if (/^[1-9]$/.test(k)) { S.sel = +k - 1; renderHotbar(); }
});

/* ---------- Bertani ---------- */
function hotItems() {
  const a = [{ id: 'hand', n: 'Tangan', icon: ICON_HAND }, { id: 'hoe', n: 'Cangkul', icon: ICON_HOE }, { id: 'can', n: 'Penyiram', icon: ICON_CAN }];
  for (const k in CROPS) if (S.inv['s_' + k] > 0) a.push({ id: 's_' + k, n: 'Bibit ' + CROPS[k].n, icon: () => seedIcon(k), ct: S.inv['s_' + k] });
  return a;
}
function useEnergy(n) { if (S.energy < n) { toast('Tenagamu habis. Tidur dulu di rumah atau tenda.'); return false; } S.energy -= n; return true; }
function farmAct(x, y) {
  const m = MAPS[S.region]; const plots = S.plots[m.id]; const key = x + ',' + y; const p = plots[key];
  const items = hotItems(); const it = items[Math.min(S.sel, items.length - 1)];
  // panen dulu kalau matang
  if (p && p.crop && !p.dead && cropStage(p) === 4) return harvest(p, key);
  if (p && p.dead && (it.id === 'hoe' || it.id === 'hand')) { delete p.crop; delete p.dead; p.grow = 0; toast('Tanaman layu dibersihkan.'); return after(); }
  if (it.id === 'hoe') {
    if (p) { toast(p.crop ? 'Sudah ada tanaman di sini.' : 'Tanah ini sudah dicangkul.'); return; }
    if (!useEnergy(2)) return; plots[key] = { wet: false, grow: 0 }; tutStep(1); return after();
  }
  if (it.id === 'can') {
    if (!p) { toast('Cangkul tanahnya dulu.'); return; }
    if (S.can <= 0) { toast(m.id === 'gurun' ? 'Penyiram kosong. Isi di sumur.' : 'Penyiram kosong. Isi di kolam.'); return; }
    if (p.wet) { toast('Sudah disiram hari ini.'); return; }
    if (!useEnergy(1)) return; S.can--; p.wet = true; tutStep(3); return after();
  }
  if (it.id.startsWith('s_')) {
    const ck = it.id.slice(2), c = CROPS[ck];
    if (!p) { toast('Cangkul tanahnya dulu.'); return; }
    if (p.crop) { toast('Sudah ada tanaman di sini.'); return; }
    if (c.reg !== m.id) { toast(`${c.n} hanya tumbuh di ${REGIONS[c.reg].n}.`); return; }
    if (m.id === 'hijau' && !c.seasons.includes(S.season)) { toast(`${c.n} tidak tumbuh di musim ${SEASONS[S.season]}.`); return; }
    S.inv[it.id]--; if (S.inv[it.id] <= 0) { delete S.inv[it.id]; S.sel = Math.min(S.sel, hotItems().length - 1); }
    p.crop = ck; p.grow = 0; tutStep(2); return after();
  }
  if (p && p.crop) { const c = CROPS[p.crop]; toast(`${c.n}: ${p.wet ? 'sudah disiram' : 'belum disiram'}, tumbuh ${Math.min(p.grow, c.days)}/${c.days} hari.`); }
  else if (!p) toast('Pilih cangkul untuk mengolah tanah.');
}
function after() { renderHotbar(); updateHUD(); saveSoon(); }
function harvest(p, key) {
  const c = CROPS[p.crop]; const n = p.crop === 'gandum' || p.crop === 'stroberi' ? 2 : 1;
  S.inv[p.crop] = (S.inv[p.crop] || 0) + n;
  const first = !S.found[p.crop]; S.found[p.crop] = (S.found[p.crop] || 0) + n;
  if (c.regrow) p.grow = c.days - c.regrow; else { delete p.crop; p.grow = 0; }
  toast(first ? `Panen pertama: ${c.n}! Tercatat di Almanak.` : `+${n} ${c.n}`); tutStep(4); after();
}

/* ---------- Hari & musim ---------- */
function dayLabel() { return `Hari ${S.day} · ${SEASONS[S.season]}`; }
function timeLabel() { const h = Math.floor(S.min / 60) % 24, mm = S.min % 60; return `${String(h).padStart(2, '0')}.${String(Math.floor(mm / 10) * 10).padStart(2, '0')}`; }
function nextDay(opts = {}) {
  // jual isi kotak kirim
  let earned = 0;
  for (const k in S.ship) { earned += Math.round(priceAt('hijau', k) * S.ship[k]); }
  S.ship = {}; S.coins += earned; S.earned += earned;
  // tumbuh
  for (const r in S.plots) {
    for (const key in S.plots[r]) { const p = S.plots[r][key]; if (p.crop && !p.dead && p.wet) p.grow++; p.wet = false; if (!p.crop && Math.random() < .05) delete S.plots[r][key]; }
  }
  S.day++; if (S.day > 28) { S.day = 1; S.season = (S.season + 1) % 4; if (S.season === 0) S.year++; seasonChange(); }
  S.min = 360; S.energy = opts.passOut ? Math.round(S.maxE * .6) : S.maxE; S.talked = {}; S.soldToday = {}; S.bargained = {}; S.can = 10;
  // cuaca per wilayah (hujan menyiram)
  S.weatherBy = {};
  for (const r in REGIONS) { const rain = Math.random() < REGIONS[r].rain[S.season]; S.weatherBy[r] = rain ? 'hujan' : 'cerah'; if (rain) for (const k in S.plots[r]) S.plots[r][k].wet = true; }
  S.weather = S.weatherBy[S.region];
  if (!S.unlockGurun && (S.earned >= 300 || S.day + S.season * 28 >= 6)) { S.unlockGurun = true; opts.unlocked = true; }
  rollDemand(); makeOrders();
  save(); return earned;
}
function seasonChange() {
  for (const key in S.plots.hijau) { const p = S.plots.hijau[key]; if (p.crop && !CROPS[p.crop].seasons.includes(S.season)) p.dead = true; }
}
function rollDemand() { S.demand = {}; for (const k in CROPS) S.demand[k] = CROPS[k].reg === 'hijau' ? +(1.4 + Math.random() * .8).toFixed(2) : +(.75 + Math.random() * .2).toFixed(2); S.demand[pick(Object.keys(CROPS).filter(k => CROPS[k].reg === 'hijau'))] = 2; }
function priceAt(region, k) {
  const c = CROPS[k]; let mult = 1;
  if (region === 'gurun') mult = S.demand[k] || 1;
  else if (c.reg === 'gurun') mult = 1.25;
  const sold = (S.soldToday[region + k] || 0);
  return Math.max(c.sell * .5, c.sell * mult * Math.pow(.97, sold));
}
function sleep() {
  confirmBox('Tidur sampai besok?', 'Isi Kotak Kirim akan dijual saat kamu tidur. Tanaman yang sudah disiram akan tumbuh.', 'Tidur', () => {
    const earned = nextDay(); summary(earned);
  });
}
function passOut() {
  const earned = nextDay({ passOut: true });
  summary(earned, 'Raka kelelahan dan tertidur. Tenaga besok hanya 60%.');
}
function summary(earned, extra) {
  const w = S.weatherBy ? S.weatherBy[S.region] : 'cerah';
  openPanel('Pagi Baru', b => {
    b.innerHTML = `<div class="big center">${dayLabel()} · Tahun ${S.year}</div>
      ${extra ? `<div class="note center">${extra}</div>` : ''}
      <div class="row" style="cursor:default"><div class="grow"><b>Hasil Kotak Kirim</b><small>Dijual semalam</small></div><span class="pr">+${earned} koin</span></div>
      <div class="row" style="cursor:default"><div class="grow"><b>Cuaca ${REGIONS[S.region].n}</b><small>${w === 'hujan' ? 'Hujan: semua ladang tersiram otomatis.' : 'Cerah: jangan lupa menyiram.'}</small></div></div>
      ${S.day === 1 ? `<div class="note">Musim ${SEASONS[S.season]} dimulai. Tanaman yang tidak cocok dengan musim ini layu.</div>` : ''}
      ${S._justUnlocked ? '' : ''}
      <div class="acts"><button class="bt go" id="okDay">Mulai hari</button></div>`;
    $('okDay').onclick = () => { closePanel(); if (S.unlockGurun && !S._gurunNoted) { S._gurunNoted = true; toast('Gerobak sudah siap! Jalan ke Gurun Pasir terbuka.'); } };
  });
  updateHUD(); renderHotbar(); rainFx();
}

/* ---------- Pesanan ---------- */
function makeOrders() {
  const pool = Object.keys(CROPS).filter(k => CROPS[k].reg === 'hijau' && CROPS[k].seasons.includes(S.season));
  const who = ['laras', 'nadia', 'kromo', 'sari', 'darto'];
  S.orders = [];
  for (let i = 0; i < 3; i++) { const k = pick(pool), q = rand(2, 5); S.orders.push({ who: pick(who), crop: k, q, reward: Math.round(CROPS[k].sell * q * 1.6), done: false }); }
}
function ordersPanel() {
  let sel = -1;
  openPanel('Papan Pesanan', b => {
    const draw = () => {
      b.innerHTML = `<div class="note">Pesanan baru setiap pagi. Pilih pesanan, lalu tekan Serahkan.</div>` +
        S.orders.map((o, i) => { const have = S.inv[o.crop] || 0; const c = CROPS[o.crop];
          return `<button class="row ${o.done ? 'off' : ''} ${sel === i ? 'sel' : ''}" data-i="${i}"><canvas data-ic="${o.crop}"></canvas><div class="grow"><b>${NPCS[o.who].n}: ${o.q} ${c.n}</b><small>${o.done ? 'Selesai' : `Kamu punya ${have} · Hadiah ${o.reward} koin + ♥`}</small></div></button>`; }).join('') +
        `<div class="acts"><button class="bt go" id="doOrd" ${sel < 0 || S.orders[sel].done || (S.inv[S.orders[sel].crop] || 0) < S.orders[sel].q ? 'disabled' : ''}>Serahkan</button></div>`;
      paintIcons(b);
      b.querySelectorAll('[data-i]').forEach(e => e.onclick = () => { const i = +e.dataset.i; if (S.orders[i].done) return; sel = i; draw(); });
      $('doOrd').onclick = () => { const o = S.orders[sel]; S.inv[o.crop] -= o.q; if (S.inv[o.crop] <= 0) delete S.inv[o.crop]; S.coins += o.reward; S.earned += o.reward; S.hearts[o.who] = Math.min(800, S.hearts[o.who] + 60); o.done = true; sel = -1; toast(`${NPCS[o.who].n} senang! +${o.reward} koin`); after(); draw(); };
    };
    draw();
  });
}

/* ---------- Toko, kotak kirim, pasar ---------- */
function shopPanel(region) {
  const list = Object.keys(CROPS).filter(k => CROPS[k].reg === region);
  let sel = null, qty = 1;
  openPanel(region === 'gurun' ? 'Bibit Gurun' : 'Toko Bibit Nadia', b => {
    const draw = () => {
      b.innerHTML = list.map(k => { const c = CROPS[k]; const ok = region === 'gurun' || c.seasons.includes(S.season);
        return `<button class="row ${sel === k ? 'sel' : ''} ${ok ? '' : 'off'}" data-k="${k}"><canvas data-ic="${k}"></canvas><div class="grow"><b>Bibit ${c.n}</b><small>${c.days} hari · ${region === 'gurun' ? 'semua musim' : c.seasons.map(s => SEASONS[s]).join(', ')}${c.regrow ? ' · berbuah ulang' : ''}${ok ? '' : ' · bukan musimnya'}</small></div><span class="pr">${c.buy}</span></button>`; }).join('') +
        (sel ? `<div class="qty"><button class="bt" id="qm">−</button><b id="qv">${qty}</b><button class="bt" id="qp">+</button></div>` : '') +
        `<div class="acts"><button class="bt go" id="buy" ${!sel || S.coins < CROPS[sel].buy * qty ? 'disabled' : ''}>${sel ? `Beli ${qty} (${CROPS[sel].buy * qty} koin)` : 'Pilih bibit'}</button></div>`;
      paintIcons(b);
      b.querySelectorAll('[data-k]').forEach(e => e.onclick = () => { sel = e.dataset.k; qty = 1; draw(); });
      if (sel) { $('qm').onclick = () => { qty = Math.max(1, qty - 1); draw(); }; $('qp').onclick = () => { qty = Math.min(99, qty + 1); draw(); }; }
      $('buy').onclick = () => { const cost = CROPS[sel].buy * qty; if (S.coins < cost) return; S.coins -= cost; S.inv['s_' + sel] = (S.inv['s_' + sel] || 0) + qty; toast(`Dapat ${qty} bibit ${CROPS[sel].n}`); after(); draw(); };
    };
    draw();
  }, true);
}
function cropsInBag() { return Object.keys(CROPS).filter(k => S.inv[k] > 0); }
function shipPanel() {
  let sel = null, qty = 1;
  openPanel('Kotak Kirim', b => {
    const draw = () => {
      const bag = cropsInBag();
      const shipped = Object.keys(S.ship);
      b.innerHTML = `<div class="note">Hasil panen di kotak ini dijual saat kamu tidur, dengan harga Desa Hijau.</div>` +
        (bag.length ? bag.map(k => `<button class="row ${sel === k ? 'sel' : ''}" data-k="${k}"><canvas data-ic="${k}"></canvas><div class="grow"><b>${CROPS[k].n} ×${S.inv[k]}</b><small>${Math.round(priceAt('hijau', k))} koin per buah</small></div></button>`).join('') : '<div class="note center">Tas belum berisi hasil panen.</div>') +
        (sel ? `<div class="qty"><button class="bt" id="qm">−</button><b id="qv">${qty}</b><button class="bt" id="qp">+</button><button class="bt" id="qa">Semua</button></div>` : '') +
        `<div class="acts"><button class="bt go" id="put" ${sel ? '' : 'disabled'}>Masukkan</button></div>` +
        (shipped.length ? `<div class="note">Di kotak: ${shipped.map(k => `${S.ship[k]} ${CROPS[k].n}`).join(', ')}</div>` : '');
      paintIcons(b);
      b.querySelectorAll('[data-k]').forEach(e => e.onclick = () => { sel = e.dataset.k; qty = S.inv[sel]; draw(); });
      if (sel) { $('qm').onclick = () => { qty = Math.max(1, qty - 1); draw(); }; $('qp').onclick = () => { qty = Math.min(S.inv[sel], qty + 1); draw(); }; $('qa').onclick = () => { qty = S.inv[sel]; draw(); }; }
      $('put').onclick = () => { S.inv[sel] -= qty; S.ship[sel] = (S.ship[sel] || 0) + qty; if (S.inv[sel] <= 0) { delete S.inv[sel]; sel = null; } else qty = S.inv[sel]; tutStep(5); after(); draw(); };
    };
    draw();
  }, true);
}
function marketPanel() {
  let sel = null, qty = 1;
  openPanel('Pasar Gurun · Bu Sari', b => {
    const draw = () => {
      const bag = cropsInBag();
      b.innerHTML = `<div class="note">Harga berubah tiap hari. Menjual barang yang sama terus-menerus membuat harganya turun.</div>` +
        (bag.length ? bag.map(k => { const pr = Math.round(priceAt('gurun', k)); const d = S.demand[k] || 1; const tag = d >= 1.9 ? ['Dicari', '#cfe8b4'] : d >= 1.3 ? ['Laku', '#ead2a4'] : ['Murah', '#f2c0a8'];
          return `<button class="row ${sel === k ? 'sel' : ''}" data-k="${k}"><canvas data-ic="${k}"></canvas><div class="grow"><b>${CROPS[k].n} ×${S.inv[k]}</b><small><span class="tg" style="background:${tag[1]}">${tag[0]}</span></small></div><span class="pr">${pr}</span></button>`; }).join('') : '<div class="note center">Tas belum berisi hasil panen.</div>') +
        (sel ? `<div class="qty"><button class="bt" id="qm">−</button><b>${qty}</b><button class="bt" id="qp">+</button><button class="bt" id="qa">Semua</button></div>` : '') +
        `<div class="acts"><button class="bt" id="buySeeds">Beli bibit gurun</button><button class="bt" id="barg" ${sel && !S.bargained[sel] ? '' : 'disabled'}>Tawar</button><button class="bt go" id="sell" ${sel ? '' : 'disabled'}>Jual</button></div>`;
      paintIcons(b);
      b.querySelectorAll('[data-k]').forEach(e => e.onclick = () => { sel = e.dataset.k; qty = S.inv[sel]; draw(); });
      if (sel) { $('qm').onclick = () => { qty = Math.max(1, qty - 1); draw(); }; $('qp').onclick = () => { qty = Math.min(S.inv[sel], qty + 1); draw(); }; $('qa').onclick = () => { qty = S.inv[sel]; draw(); }; }
      $('sell').onclick = () => { sellMarket(sel, qty, 1); sel = null; draw(); };
      $('barg').onclick = () => bargain(sel, qty, m => { sellMarket(sel, qty, m); sel = null; });
      $('buySeeds').onclick = () => { closePanel(); shopPanel('gurun'); };
    };
    b._redraw = draw; draw();
  }, true);
}
function sellMarket(k, q, mult) {
  let total = 0; for (let i = 0; i < q; i++) { total += priceAt('gurun', k) * mult; S.soldToday['gurun' + k] = (S.soldToday['gurun' + k] || 0) + 1; }
  total = Math.round(total); S.inv[k] -= q; if (S.inv[k] <= 0) delete S.inv[k]; S.coins += total; S.earned += total;
  toast(`Terjual ${q} ${CROPS[k].n}: +${total} koin`); after();
}
function bargain(k, q, done) {
  S.bargained[k] = true;
  openPanel('Tawar-menawar', b => {
    const z0 = rand(25, 60), zw = 16; let pos = 0, dir = 1, raf = 0, stopped = false;
    b.innerHTML = `<div class="note">Bu Sari: "${q} ${CROPS[k].n}? Coba tawar, asal jangan serakah."</div>
      <div class="meter"><div class="zone" style="left:${z0}%;width:${zw}%"></div><div class="mk" id="mk"></div></div>
      <div class="note">Hentikan penanda di area hijau untuk harga +25%. Meleset jauh, harga turun 10%.</div>
      <div class="acts"><button class="bt go" id="stopBtn">Berhenti</button></div>`;
    const mkEl = $('mk');
    const tick = () => { if (stopped) return; pos += dir * 1.6; if (pos >= 100 || pos <= 0) dir *= -1; mkEl.style.left = `calc(${pos}% - 4px)`; raf = requestAnimationFrame(tick); };
    tick();
    $('stopBtn').onclick = () => {
      stopped = true; cancelAnimationFrame(raf);
      const inZone = pos >= z0 && pos <= z0 + zw, near = pos >= z0 - 10 && pos <= z0 + zw + 10;
      const m = inZone ? 1.25 : near ? 1 : .9;
      b.querySelector('.acts').innerHTML = `<div class="big center" style="flex:1">${inZone ? 'Berhasil! Harga naik 25%' : near ? 'Hampir. Harga tetap.' : 'Terlalu serakah. Harga turun 10%.'}</div><button class="bt go" id="okB">Jual</button>`;
      $('okB').onclick = () => { closePanel(); done(m); marketPanel(); };
    };
  }, true);
}
function bagPanel() {
  openPanel('Tas', b => {
    const crops = cropsInBag(); const seeds = Object.keys(CROPS).filter(k => S.inv['s_' + k] > 0);
    b.innerHTML = `<div class="row" style="cursor:default"><canvas data-raw="can"></canvas><div class="grow"><b>Penyiram</b><small>Isi ${S.can}/10</small></div></div>` +
      `<div class="note"><b>Hasil panen</b></div>` + (crops.length ? crops.map(k => `<div class="row" style="cursor:default"><canvas data-ic="${k}"></canvas><div class="grow"><b>${CROPS[k].n}</b><small>Harga dasar ${CROPS[k].sell}</small></div><span class="pr">×${S.inv[k]}</span></div>`).join('') : '<div class="note">Belum ada.</div>') +
      `<div class="note"><b>Bibit</b></div>` + (seeds.length ? seeds.map(k => `<div class="row" style="cursor:default"><canvas data-seed="${k}"></canvas><div class="grow"><b>Bibit ${CROPS[k].n}</b><small>${CROPS[k].days} hari</small></div><span class="pr">×${S.inv['s_' + k]}</span></div>`).join('') : '<div class="note">Belum ada.</div>');
    paintIcons(b);
  });
}

/* ---------- Almanak ---------- */
function almanakPanel() {
  let sel = null;
  openPanel('Almanak', b => {
    const draw = () => {
      const n = ALMANAK.filter(k => S && S.found[k]).length;
      b.innerHTML = `<div class="note">${n} dari ${ALMANAK.length} tanaman ditemukan. Panen tanaman baru untuk mengisinya.</div><div class="grid">` +
        ALMANAK.map(k => (S && S.found[k]) ? `<button class="cell ${sel === k ? 'sel' : ''}" data-k="${k}"><canvas data-ic="${k}"></canvas></button>` : `<button class="cell" data-q="${k}">?</button>`).join('') + '</div>' +
        (sel ? (() => { const c = CROPS[sel]; return `<div class="row" style="cursor:default"><canvas data-ic="${sel}"></canvas><div class="grow"><b>${c.n}</b><small>${c.days} hari · ${c.reg === 'gurun' ? 'Gurun Pasir, semua musim' : c.seasons.map(s => SEASONS[s]).join(', ')} · harga dasar ${c.sell} · dipanen ${S.found[sel]}×</small></div></div>`; })() : '');
      paintIcons(b);
      b.querySelectorAll('[data-k]').forEach(e => e.onclick = () => { sel = e.dataset.k; draw(); });
      b.querySelectorAll('[data-q]').forEach(e => e.onclick = () => { const k = e.dataset.q; toast(CROPS[k] ? 'Belum pernah dipanen.' : `Tanaman ini ada di wilayah yang belum terbuka.`); });
    };
    draw();
  });
}

/* ---------- Perjalanan ---------- */
function travelPanel() {
  const here = S.region; let sel = null;
  const dest = [
    { id: 'hijau', n: 'Desa Hijau', sub: 'Rumah, toko bibit, kotak kirim' },
    { id: 'gurun', n: 'Gurun Pasir', sub: 'Pasar dengan harga tinggi, bibit gurun', lock: !S.unlockGurun ? 'Kumpulkan 300 koin hasil kerja atau tunggu hari ke-6' : null },
    { id: 'salju', n: 'Lembah Salju', sub: 'Rumah kaca & tanaman dingin', lock: 'Segera hadir' },
    { id: 'rawa', n: 'Rawa Kabut', sub: 'Bertani di malam hari', lock: 'Segera hadir' },
  ];
  openPanel('Rute Gerobak', b => {
    const draw = () => {
      b.innerHTML = dest.map(d => `<button class="row ${d.id === here ? '' : ''} ${d.lock ? 'off' : ''} ${sel === d.id ? 'sel' : ''}" data-d="${d.id}"><div class="grow"><b>${d.n}${d.id === here ? ' · kamu di sini' : ''}</b><small>${d.lock ? d.lock : d.sub}</small></div>${!d.lock && d.id !== here ? '<span class="tg">2 hari</span>' : ''}</button>`).join('') +
        `<div class="note">Selama perjalanan 2 hari berlalu. Ladang hanya tumbuh kalau turun hujan. Isi Kotak Kirim tetap dijual.</div>
        <div class="acts"><button class="bt" id="tSleep">Tidur di sini</button><button class="bt go" id="tGo" ${sel ? '' : 'disabled'}>Berangkat</button></div>`;
      b.querySelectorAll('[data-d]').forEach(e => e.onclick = () => { const d = dest.find(x => x.id === e.dataset.d); if (d.lock || d.id === here) { if (d.lock) toast(d.lock); return; } sel = d.id; draw(); });
      $('tGo').onclick = () => { closePanel(); journey(sel); };
      $('tSleep').onclick = () => { closePanel(); sleep(); };
    };
    draw();
  }, true);
}
const EVENTS = [
  { t: 'Roda Gerobak Patah!', d: 'Batu besar membuat roda kanan lepas.', o: [['Perbaiki sendiri', 'Tenaga −20', s => { s.energy = Math.max(10, s.energy - 20); return 'Roda terpasang lagi, tapi kamu kelelahan.'; }], ['Bayar tukang lewat', '30 koin', s => { if (s.coins < 30) return 'Koin kurang, akhirnya kamu perbaiki sendiri.'; s.coins -= 30; return 'Roda diperbaiki dengan cepat.'; }], ['Minta tolong Pak Darto', 'Dia minta 2 hasil panen', s => { const k = cropsInBag()[0]; if (!k || s.inv[k] < 2) return 'Kamu tidak punya hasil panen. Pak Darto tetap membantu.'; s.inv[k] -= 2; if (s.inv[k] <= 0) delete s.inv[k]; s.hearts.darto += 80; return 'Pak Darto membantu dan jadi lebih akrab denganmu.'; }]] },
  { t: 'Pedagang Keliling', d: 'Seorang pedagang menawarkan bibit langka.', o: [['Beli 2 bibit nanas', '60 koin', s => { if (s.coins < 60) return 'Koinmu tidak cukup.'; s.coins -= 60; s.inv.s_nanas = (s.inv.s_nanas || 0) + 2; return 'Dapat 2 bibit nanas!'; }], ['Lewati', 'Hemat koin', () => 'Kamu melanjutkan perjalanan.']] },
  { t: 'Hujan Meteor Bibit', d: 'Bintang jatuh menaburkan biji bercahaya di jalan.', o: [['Kumpulkan', 'Gratis', s => { const k = pick(Object.keys(CROPS)); s.inv['s_' + k] = (s.inv['s_' + k] || 0) + 3; return `Dapat 3 bibit ${CROPS[k].n}!`; }]] },
  { t: 'Kambing Tersesat', d: 'Seekor kambing mengikuti gerobakmu.', o: [['Antar ke pemiliknya', 'Tenaga −10', s => { s.energy = Math.max(10, s.energy - 10); s.coins += 40; return 'Pemiliknya berterima kasih dan memberi 40 koin.'; }], ['Biarkan', '', () => 'Kambing itu kembali ke padang.']] },
  { t: 'Jalan Pintas Berkabut', d: 'Ada jalan kecil yang tertutup kabut.', o: [['Ambil jalan pintas', 'Untung-untungan', s => { if (Math.random() < .5) { s._fast = true; return 'Berhasil! Kamu tiba lebih cepat.'; } s.energy = Math.max(10, s.energy - 20); return 'Kamu tersesat sebentar. Tenaga −20.'; }], ['Jalan biasa', 'Aman', () => 'Perjalanan aman.']] },
  { t: 'Pencuri Sayur', d: 'Seseorang mengendap ke belakang gerobak.', o: [['Kejar', 'Tenaga −15', s => { s.energy = Math.max(10, s.energy - 15); return 'Pencurinya kabur. Muatanmu aman.'; }], ['Biarkan', 'Kehilangan sebagian panen', s => { let lost = 0; for (const k of cropsInBag()) { const n = Math.floor(s.inv[k] * .3); s.inv[k] -= n; lost += n; if (s.inv[k] <= 0) delete s.inv[k]; } return lost ? `${lost} hasil panen hilang.` : 'Ternyata tidak ada yang diambil.'; }]] },
];
function journey(to) {
  let prog = 0;
  openPanel('Dalam Perjalanan', b => {
    b.innerHTML = `<div class="big center">Menuju ${REGIONS[to].n}</div><div class="prog"><div id="jp" style="width:0%"></div></div><div class="note center" id="jn">Gerobak berderit di jalan berbatu…</div>`;
    let evShown = false; const ev = Math.random() < .7 ? pick(EVENTS) : null;
    const iv = setInterval(() => {
      if (!$('jp')) { clearInterval(iv); return; }
      prog += 2; $('jp').style.width = prog + '%';
      if (ev && !evShown && prog >= 50) { evShown = true; clearInterval(iv); roadEvent(ev, () => finish()); }
      if (prog >= 100) { clearInterval(iv); finish(); }
    }, 40);
    const finish = () => {
      const days = S._fast ? 1 : 2; delete S._fast; let earned = 0;
      const old = S.region; S.region = to; for (let i = 0; i < days; i++) earned += nextDay();
      S.weather = S.weatherBy[to];
      const m = MAPS[to]; const c = m.objs.find(o => o.t === 'cart'); P.x = P.rx = c.x + 1; P.y = P.ry = c.y + 2; P.path = []; S.px = P.x; S.py = P.y;
      closePanel(); save();
      openPanel(`Tiba di ${REGIONS[to].n}`, b2 => {
        b2.innerHTML = `<div class="big center">${dayLabel()}</div><div class="note center">${days} hari perjalanan. ${earned ? `Kotak Kirim terjual +${earned} koin.` : ''}</div>
          <div class="note">${to === 'gurun' ? 'Di sini air terbatas: isi penyiram di sumur. Jual hasil panen Desa Hijau ke Bu Sari, harganya bisa dua kali lipat. Bibit gurun hanya tumbuh di sini.' : 'Selamat datang kembali di rumah. Periksa ladangmu!'}</div>
          <div class="acts"><button class="bt go" id="okArr">Ayo</button></div>`;
        $('okArr').onclick = () => closePanel();
      });
      updateHUD(); renderHotbar(); rainFx();
    };
  }, false, true);
}
function roadEvent(ev, done) {
  let sel = -1;
  openPanel(ev.t, b => {
    const draw = () => {
      b.innerHTML = `<div class="note">${ev.d}</div>` + ev.o.map((o, i) => `<button class="row ${sel === i ? 'sel' : ''}" data-i="${i}"><div class="grow"><b>${o[0]}</b><small>${o[1]}</small></div></button>`).join('') +
        `<div class="acts"><button class="bt go" id="evGo" ${sel < 0 ? 'disabled' : ''}>Pilih</button></div>`;
      b.querySelectorAll('[data-i]').forEach(e => e.onclick = () => { sel = +e.dataset.i; draw(); });
      $('evGo').onclick = () => { const msg = ev.o[sel][2](S); b.innerHTML = `<div class="note center big">${msg}</div><div class="acts"><button class="bt go" id="evOk">Lanjut</button></div>`; $('evOk').onclick = () => { closePanel(); done(); }; };
    };
    draw();
  }, false, true);
}

/* ---------- Bicara ---------- */
const LINES = {
  laras: ['Nenek dulu selalu menyiram ladang pagi-pagi sekali.', 'Kalau hujan, kamu tidak perlu menyiram. Enak, kan?', 'Pesanan di papan itu dari warga. Hadiahnya lumayan!', 'Musim berganti setiap 28 hari. Tanaman di luar musimnya akan layu.'],
  nadia: ['Bibit segar hari ini! Ketuk lapak untuk berbelanja.', 'Tomat dan jagung bisa dipanen berkali-kali.', 'Stroberi hanya tumbuh di musim Semi.'],
  sari: ['Hasil panen Desa Hijau laku keras di sini.', 'Coba tawar, siapa tahu harganya naik.', 'Nanas dan kopi hanya bisa tumbuh di pasir gurun.'],
  darto: ['Aku sudah berkeliling semua wilayah. Lembah Salju sangat dingin…', 'Di Rawa Kabut, tanaman bersinar di malam hari. Konon.', 'Sumur di sini cukup untuk 10 kali siram.'],
  kromo: ['Gerobakmu masih kuat, tapi suatu hari perlu diperbaiki.'],
};
function talk(who) {
  const first = !S.talked[who]; S.talked[who] = true; if (first) S.hearts[who] = Math.min(800, S.hearts[who] + 10);
  const h = Math.floor(S.hearts[who] / 100);
  openPanel(NPCS[who].n, b => {
    b.innerHTML = `<div class="row" style="cursor:default"><canvas data-npc="${who}"></canvas><div class="grow"><b>${NPCS[who].role}</b><span class="hearts">${Array.from({ length: 8 }, (_, i) => `<i class="${i < h ? 'on' : ''}"></i>`).join('')}</span></div></div>
      <div class="big" style="font-size:17px;line-height:1.4">"${pick(LINES[who])}"</div>
      <div class="acts">${who === 'nadia' ? '<button class="bt go" id="tShop">Lihat bibit</button>' : ''}${who === 'sari' ? '<button class="bt go" id="tMk">Buka pasar</button>' : ''}<button class="bt" id="tOk">Tutup</button></div>`;
    paintIcons(b);
    $('tOk').onclick = closePanel; if ($('tShop')) $('tShop').onclick = () => { closePanel(); shopPanel('hijau'); }; if ($('tMk')) $('tMk').onclick = () => { closePanel(); marketPanel(); };
  });
  saveSoon();
}
function useObj(o) {
  switch (o.use) {
    case 'sleep': sleep(); break;
    case 'ship': shipPanel(); break;
    case 'refill': S.can = 10; toast('Penyiram terisi penuh (10).'); after(); break;
    case 'well': if (S.can >= 10) toast('Penyiram sudah penuh.'); else { S.can = 10; toast('Penyiram diisi dari sumur (10).'); after(); } break;
    case 'orders': ordersPanel(); break;
    case 'shop': shopPanel('hijau'); break;
    case 'market': marketPanel(); break;
    case 'travel': travelPanel(); break;
    case 'talk': talk(o.who); break;
  }
}

/* ---------- Panel umum ---------- */
const panelStack = [];
function panelOpen() { return !$('panel').classList.contains('hidden'); }
function openPanel(title, build, wide, noClose) {
  if (panelOpen()) closePanel(true);
  $('pTitle').textContent = title; const b = $('pBody'); b.innerHTML = ''; build(b);
  $('panel').classList.remove('hidden'); $('veil').classList.remove('hidden');
  $('pClose').classList.toggle('hidden', !!noClose); $('panel').dataset.noclose = noClose ? '1' : '';
  pushBack('panel');
}
function closePanel(silent) { $('panel').classList.add('hidden'); $('veil').classList.add('hidden'); $('pBody').innerHTML = ''; updateHUD(); renderHotbar(); }
$('pClose').onclick = () => closePanel();
$('veil').onclick = () => { if (!$('panel').dataset.noclose) closePanel(); };
function confirmBox(title, text, yes, onYes, danger) {
  openPanel(title, b => {
    b.innerHTML = `<div class="note" style="font-size:16px">${text}</div><div class="acts"><button class="bt" id="cNo">Batal</button><button class="bt ${danger ? 'danger' : 'go'}" id="cYes">${yes}</button></div>`;
    $('cNo').onclick = () => closePanel(); $('cYes').onclick = () => { closePanel(); onYes(); };
  });
}
function paintIcons(root) {
  root.querySelectorAll('canvas[data-ic]').forEach(c => { const s = cropIcon(c.dataset.ic); c.width = 16; c.height = 16; c.getContext('2d').drawImage(s, 0, 0); });
  root.querySelectorAll('canvas[data-seed]').forEach(c => { const s = seedIcon(c.dataset.seed); c.width = 16; c.height = 16; c.getContext('2d').drawImage(s, 0, 0); });
  root.querySelectorAll('canvas[data-raw="can"]').forEach(c => { const s = ICON_CAN(); c.width = 8; c.height = 8; c.getContext('2d').drawImage(s, 0, 0); });
  root.querySelectorAll('canvas[data-npc]').forEach(c => { c.width = 16; c.height = 16; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(IMG.npc, NPCS[c.dataset.npc].f * 16, 2, 16, 16, 0, 0, 16, 16); });
}
let toastT = 0;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 2600); }

/* ---------- HUD ---------- */
function updateHUD() {
  if (!S) return;
  $('hDay').textContent = dayLabel(); $('hTime').textContent = timeLabel();
  $('hPlace').textContent = REGIONS[S.region].n; $('hWeather').textContent = (S.weather === 'hujan' ? 'Hujan' : 'Cerah') + ` · Air ${S.can}/10`;
  $('hEnergy').style.width = (S.energy / S.maxE * 100) + '%'; $('hCoins').textContent = S.coins;
  const n = S.orders.filter(o => !o.done && (S.inv[o.crop] || 0) >= o.q).length; const bd = $('ordBadge'); bd.textContent = n; bd.classList.toggle('hidden', !n);
}
function renderHotbar() {
  if (!S) return; const items = hotItems(); if (S.sel >= items.length) S.sel = 0;
  const hb = $('hotbar'); hb.innerHTML = '';
  items.forEach((it, i) => {
    const b = document.createElement('button'); b.className = 'sl' + (i === S.sel ? ' sel' : ''); b.setAttribute('aria-label', it.n);
    const c = it.icon(); const cc = document.createElement('canvas'); cc.width = c.width; cc.height = c.height; cc.getContext('2d').drawImage(c, 0, 0); b.appendChild(cc);
    if (it.ct != null) { const s = document.createElement('span'); s.className = 'ct'; s.textContent = it.ct; b.appendChild(s); }
    b.onclick = () => { S.sel = i; renderHotbar(); toast(it.n); };
    hb.appendChild(b);
  });
}
function rainFx() { $('rain').classList.toggle('on', screen === 'game' && S && S.weather === 'hujan'); }

/* ---------- Tutorial ---------- */
const TUT = ['Pilih Cangkul di bawah, lalu ketuk tanah di dalam pagar ladang.', 'Bagus! Pilih bibit, lalu ketuk tanah yang sudah dicangkul.', 'Sekarang pilih Penyiram dan siram bibitnya.', 'Tidur di rumah untuk melewati hari. Tanaman yang disiram akan tumbuh.', 'Masukkan hasil panen ke Kotak Kirim di depan rumah untuk dijual.', 'Hebat! Cek Papan Pesanan dan, nanti, gerobak di ujung jalan untuk berkelana.'];
function tutStep(n) { if (S.tut === n - 1 || (n === 4 && S.tut < 4)) { S.tut = n; toast(TUT[Math.min(n, TUT.length - 1)]); } }

/* ---------- Menu & pengaturan ---------- */
function menuPanel() {
  openPanel('Menu', b => {
    b.innerHTML = `<button class="row" id="mHelp"><div class="grow"><b>Cara bermain</b><small>Bertani, menjual, dan berkelana</small></div></button>
      <button class="row" id="mSet"><div class="grow"><b>Pengaturan</b><small>Tema warna dan versi</small></div></button>
      <button class="row" id="mHome"><div class="grow"><b>Kembali ke beranda</b><small>Progres tersimpan otomatis</small></div></button>`;
    $('mHelp').onclick = helpPanel; $('mSet').onclick = settingsPanel; $('mHome').onclick = () => { closePanel(); goHome(); };
  });
}
function helpPanel() {
  openPanel('Cara Bermain', b => {
    b.innerHTML = `<div class="note">1. Ketuk tanah atau benda: Raka akan berjalan ke sana.<br>2. Pilih alat di bawah: Cangkul untuk mengolah tanah, bibit untuk menanam, Penyiram untuk menyiram. Tanaman matang dipanen cukup dengan mengetuknya.<br>3. Isi penyiram di kolam (Desa Hijau) atau sumur (Gurun).<br>4. Tidur di rumah atau tenda untuk ganti hari. Tanaman tumbuh hanya kalau disiram atau turun hujan.<br>5. Jual lewat Kotak Kirim, Pasar Gurun, atau penuhi Pesanan warga.<br>6. Musim berganti tiap 28 hari. Tanaman di luar musim akan layu.<br>Keyboard: panah/WASD jalan, Spasi beraksi, 1–9 pilih alat.</div>`;
  });
}
function settingsPanel() {
  openPanel('Pengaturan', b => {
    const draw = () => {
      b.innerHTML = `<div class="note"><b>Tema warna</b></div><div class="themes">` + THEMES.map((t, i) => `<button class="th ${pref.theme === i ? 'sel' : ''}" data-t="${i}" style="background:${t[1]};color:${t[4]};box-shadow:inset 0 0 0 4px ${t[3]}">${t[0]}</button>`).join('') + `</div>
        ${S ? '<div class="acts"><button class="bt danger" id="rst">Hapus progres</button></div>' : ''}
        <div class="note center">versi ${VERSION} (${VERSION_DATE})<br>Grafik: "Zelda-like tilesets and sprites" oleh ArMM1998 dan "Farming crops 16x16" oleh josehzz, OpenGameArt.org (CC0).</div>`;
      b.querySelectorAll('[data-t]').forEach(e => e.onclick = () => { pref.theme = +e.dataset.t; applyTheme(); savePref(); draw(); });
      if ($('rst')) $('rst').onclick = () => confirmBox('Hapus semua progres?', 'Ladang, koin, dan almanak akan kembali ke awal. Ini tidak bisa dibatalkan.', 'Hapus', () => { localStorage.removeItem(SAVE_KEY); S = null; goHome(); }, true);
    };
    draw();
  });
}
function applyTheme() {
  const t = THEMES[pref.theme] || THEMES[0]; const r = document.documentElement.style;
  r.setProperty('--panel', t[1]); r.setProperty('--border', t[2]); r.setProperty('--inset', t[3]); r.setProperty('--text', t[4]); r.setProperty('--accent', t[5]); r.setProperty('--slot', t[6]); r.setProperty('--row', t[7]);
  r.setProperty('--sub', t[4]); document.querySelector('meta[name=theme-color]').content = t[2];
}

/* ---------- Layar ---------- */
function goHome() {
  screen = 'home'; $('home').classList.remove('hidden'); $('hud').classList.add('hidden'); rainFx();
  const s = loadSave(); $('btContinue').classList.toggle('hidden', !s);
  if (s) { $('saveInfo').textContent = `Tahun ${s.year} · ${SEASONS[s.season]} hari ${s.day} · ${s.coins} koin`; }
  if (!S) S = s || newState();
}
function startGame(fresh) {
  if (fresh) { S = newState(); makeOrders(); rollDemand(); S.weatherBy = { hijau: 'cerah', gurun: 'cerah' }; }
  else S = loadSave() || newState();
  S.started = true; save();
  P.x = P.rx = S.px; P.y = P.ry = S.py; P.path = []; P.dir = 0;
  screen = 'game'; $('home').classList.add('hidden'); $('hud').classList.remove('hidden');
  updateHUD(); renderHotbar(); rainFx(); pushBack('game');
  if (fresh) openPanel('Warisan Nenek', b => {
    b.innerHTML = `<div class="note" style="font-size:16px;line-height:1.45">Raka mewarisi kebun dan gerobak tua dari Nenek. Pohon Ajaib di Puncak Awan mulai layu, dan konon hanya petani pengembara yang bisa menghidupkannya kembali.<br><br>Mulailah dari ladang kecil ini. Kumpulkan koin, penuhi pesanan warga, lalu bawa gerobakmu berkelana.</div><div class="acts"><button class="bt go" id="stOk">Mulai bertani</button></div>`;
    $('stOk').onclick = () => { closePanel(); toast(TUT[0]); };
  });
}
$('btContinue').onclick = () => startGame(false);
$('btNew').onclick = () => { if (loadSave()) confirmBox('Mulai petualangan baru?', 'Progres yang tersimpan akan ditimpa.', 'Mulai baru', () => startGame(true), true); else startGame(true); };
$('btAlmanakHome').onclick = () => { S = loadSave() || S || newState(); almanakPanel(); };
$('btSettingsHome').onclick = settingsPanel;
$('btBag').onclick = bagPanel; $('btOrders').onclick = ordersPanel; $('btAlmanak').onclick = almanakPanel; $('btMenu').onclick = menuPanel;

/* ---------- Tombol kembali (Android) ---------- */
let backDepth = 0;
function pushBack(tag) { try { history.pushState({ k: tag, id: Date.now() }, ''); backDepth++; } catch (e) { } }
window.addEventListener('popstate', () => {
  if (panelOpen()) { if ($('panel').dataset.noclose) { pushBack('panel'); return; } closePanel(); return; }
  if (screen === 'game') { pushBack('game'); confirmBox('Kembali ke beranda?', 'Progres sudah tersimpan otomatis.', 'Ke beranda', goHome); return; }
  confirmBox('Keluar dari Kebun Ajaib?', 'Progres sudah tersimpan.', 'Keluar', () => { history.go(-(backDepth + 1)); });
});
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('touchstart', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
let lastTouch = 0; document.addEventListener('touchend', e => { const n = Date.now(); if (n - lastTouch < 300) e.preventDefault(); lastTouch = n; }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'game') save(); });

/* ---------- Loop ---------- */
let last = performance.now();
function loop(ts) { const dt = Math.min(50, ts - last); last = ts; if (S) update(dt); draw(ts); requestAnimationFrame(loop); }

/* ---------- PWA ---------- */
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'activated' && screen === 'home') location.reload(); }); });
  }).catch(() => { });
}

/* ---------- Mulai ---------- */
(async function init() {
  applyTheme(); resize();
  await Promise.all([loadImg('ow', 'assets/overworld.png'), loadImg('ch', 'assets/character.png'), loadImg('obj', 'assets/objects.png'), loadImg('crops', 'assets/crops.png'), loadImg('extra', 'assets/extra.png'), loadImg('npc', 'assets/npc.png')]);
  MAPS.hijau = buildHijau(); MAPS.gurun = buildGurun();
  setCssIcons(); goHome(); pushBack('home');
  requestAnimationFrame(loop);
})();
