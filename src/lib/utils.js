// ---------- 日期 ----------
export const pad = (n) => String(n).padStart(2, '0');
export const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayKey = () => toKey(new Date());
export const parseKey = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const daysInMonth = (y, m) => new Date(y, m, 0).getDate(); // m: 1-12
export const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
export const weekday = (k) => '星期' + WEEK[parseKey(k).getDay()];
export const addDays = (k, n) => {
  const d = parseKey(k);
  d.setDate(d.getDate() + n);
  return toKey(d);
};
// 兩個日期相差幾天（b - a）
export const diffDays = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000);
export const fmtDate = (k, withYear = true) => {
  const [y, m, d] = k.split('-').map(Number);
  return withYear ? `${y}/${m}/${d}` : `${m}/${d}`;
};
export const fmtLong = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return `${y} 年 ${m} 月 ${d} 日`;
};
// 週一為一週開始
export const weekStart = (k) => {
  const d = parseKey(k);
  const off = (d.getDay() + 6) % 7;
  return addDays(k, -off);
};
export const relTime = (ts) => {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return '剛剛';
  if (s < 3600) return `${Math.floor(s / 60)} 分鐘前`;
  if (s < 86400) return `${Math.floor(s / 3600)} 小時前`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} 天前`;
  return fmtDate(toKey(new Date(ts)));
};

// 在一起：起始日算第 1 天
export const togetherDays = (start, today = todayKey()) => (start ? diffDays(start, today) + 1 : 0);
// 拆成 年 / 月 / 日
export function ymdSince(start, today = todayKey()) {
  if (!start) return { y: 0, m: 0, d: 0 };
  const a = parseKey(start), b = parseKey(today);
  let y = b.getFullYear() - a.getFullYear();
  let m = b.getMonth() - a.getMonth();
  let d = b.getDate() - a.getDate();
  if (d < 0) { m -= 1; d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
  if (m < 0) { y -= 1; m += 12; }
  return { y: Math.max(0, y), m: Math.max(0, m), d: Math.max(0, d) };
}

// ---------- 主題（整個情侶空間共用）----------
// pri = 主色、sec = 輔色、accent = 強調色（按鈕）
// 「繽紛」系列有網點背景；「簡約」系列只用兩個主色、純色背景、較淡的陰影
export const THEMES = {
  strawberry: { name: '草莓牛奶', bg: '#F9B9C8', bg2: '#FCD3DD', pri: '#FFC9D6', priInk: '#E8457C', sec: '#C6E6F2', secInk: '#2A93B8', accent: '#FFD66B', paper: '#FFFDFB', ink: '#2B2222', soft: '#FFF1F4', line: '#2B2222' },
  sakura: { name: '櫻花', bg: '#F6C6D4', bg2: '#FADCE5', pri: '#FFD6E0', priInk: '#D94F7A', sec: '#D8EFC9', secInk: '#4F9A3A', accent: '#FFE38A', paper: '#FFFDFC', ink: '#2B2222', soft: '#FFF2F6', line: '#2B2222' },
  peach: { name: '蜜桃汽水', bg: '#FFB48F', bg2: '#FFD0B5', pri: '#FFD0BD', priInk: '#E8613A', sec: '#FFE7A3', secInk: '#C98A00', accent: '#8FD3C1', paper: '#FFFDF9', ink: '#2B2222', soft: '#FFF3EB', line: '#2B2222' },
  grapefruit: { name: '葡萄柚', bg: '#FF9E8A', bg2: '#FFC0B2', pri: '#FFD1C7', priInk: '#E04B3A', sec: '#FFF0B3', secInk: '#B38600', accent: '#9ADBC5', paper: '#FFFDFB', ink: '#2B2222', soft: '#FFF2EE', line: '#2B2222' },
  lemon: { name: '檸檬氣泡', bg: '#F7D96A', bg2: '#FBE9A3', pri: '#FFC4C4', priInk: '#E0414B', sec: '#BDE6F6', secInk: '#1F8DC0', accent: '#7FD39A', paper: '#FFFFFB', ink: '#2B2A1E', soft: '#FFFAE3', line: '#2B2A1E' },
  matcha: { name: '抹茶拿鐵', bg: '#A9D18E', bg2: '#C8E4B4', pri: '#FFD3D3', priInk: '#E0566A', sec: '#D6EFC4', secInk: '#4E9A2E', accent: '#FFDD6E', paper: '#FFFFFB', ink: '#263022', soft: '#F2F9EC', line: '#263022' },
  mintchoco: { name: '薄荷巧克力', bg: '#9ED9C8', bg2: '#C3E9DE', pri: '#C9EDE2', priInk: '#23866A', sec: '#E6D3C3', secInk: '#7A5236', accent: '#FFD86B', paper: '#FFFFFD', ink: '#2A2420', soft: '#EEF9F5', line: '#2A2420' },
  sky: { name: '晴空', bg: '#8CCBEA', bg2: '#B7DFF3', pri: '#FFCBD8', priInk: '#E2507C', sec: '#BDE8E1', secInk: '#1F9989', accent: '#FFD45C', paper: '#FFFFFF', ink: '#1F2630', soft: '#EFF8FD', line: '#1F2630' },
  soda: { name: '藍色汽水', bg: '#7FB8F0', bg2: '#A9D0F6', pri: '#FFD0DB', priInk: '#E2507C', sec: '#FFF1A8', secInk: '#B38A00', accent: '#A8E6CF', paper: '#FFFFFF', ink: '#1E2633', soft: '#EEF6FE', line: '#1E2633' },
  lavender: { name: '薰衣草', bg: '#BBA8EC', bg2: '#D5C9F5', pri: '#F7C9E6', priInk: '#C83A98', sec: '#CFE4FB', secInk: '#3B7FD0', accent: '#FFD86B', paper: '#FFFDFF', ink: '#272233', soft: '#F6F2FD', line: '#272233' },
  taro: { name: '芋泥', bg: '#C9B3E6', bg2: '#DDCEF0', pri: '#E8DAF7', priInk: '#8A55C9', sec: '#FFF4DC', secInk: '#A47A2E', accent: '#FFD86B', paper: '#FFFEFC', ink: '#2A2433', soft: '#F7F2FC', line: '#2A2433' },
  milktea: { name: '奶茶', bg: '#D7B899', bg2: '#E7D2BE', pri: '#F6D0C4', priInk: '#C2543C', sec: '#E9DFC9', secInk: '#8A6A2B', accent: '#F7C96B', paper: '#FFFCF7', ink: '#33261C', soft: '#FAF3EA', line: '#33261C' },
  night: { name: '星空', bg: '#262842', bg2: '#33365A', pri: '#F49BB8', priInk: '#FF86B0', sec: '#8FD6E8', secInk: '#6FD3EA', accent: '#FFD66B', paper: '#2F3150', ink: '#F4F1FA', soft: '#3A3D60', line: '#0F1020', dark: true },
};

// 簡約雙色：c1 主色（淺／深）、c2 輔色（淺／深）
const plain = (name, bg, paper, ink, [c1, c1Ink], [c2, c2Ink], soft, dark = false) => ({
  name, bg, bg2: bg, paper, ink, line: ink, soft, pri: c1, priInk: c1Ink, sec: c2, secInk: c2Ink, accent: c1, plain: true, dark,
});
Object.assign(THEMES, {
  mono: plain('黑白', '#ECECEC', '#FFFFFF', '#222222', ['#E4E4E4', '#222222'], ['#F6F6F6', '#666666'], '#F5F5F5'),
  oat: plain('燕麥奶', '#EFE8DD', '#FFFDF9', '#3B3128', ['#E6D6C0', '#8A6440'], ['#F4EEE5', '#8A7A66'], '#F7F2EA'),
  mist: plain('霧藍', '#E3E9EF', '#FFFFFF', '#26303B', ['#CCDAE8', '#46638A'], ['#EEF2F6', '#6B7F95'], '#F2F5F9'),
  sage: plain('鼠尾草', '#E5EBE1', '#FFFFFC', '#2C3329', ['#CBD8C2', '#5B7A4D'], ['#F2EFE6', '#8C8366'], '#F3F6F0'),
  rose: plain('乾燥玫瑰', '#F1E6E4', '#FFFCFB', '#3A2E2D', ['#EAD2CE', '#A55E5A'], ['#F3EEEC', '#8D7774'], '#F8F1F0'),
  apricot: plain('杏桃', '#F6EAE0', '#FFFDFA', '#3A2D25', ['#F3D1BB', '#B8653A'], ['#FBF6F1', '#8C7565'], '#FAF2EC'),
  butter: plain('奶油', '#F5EFDC', '#FFFEF8', '#35301F', ['#F0E1A9', '#9C7A17'], ['#FBF8EE', '#8A8160'], '#FAF6E8'),
  charcoal: plain('炭灰', '#232326', '#2E2E33', '#EDEDF0', ['#E7B6C4', '#F0B8C8'], ['#3F3F46', '#B9B9C2'], '#38383F', true),
});
THEMES.charcoal.line = '#0E0E10';

export const THEME_GROUPS = [
  ['繽紛', Object.keys(THEMES).filter((k) => !THEMES[k].plain)],
  ['簡約雙色', Object.keys(THEMES).filter((k) => THEMES[k].plain)],
];

export function applyTheme(key) {
  const t = THEMES[key] || THEMES.strawberry;
  const r = document.documentElement.style;
  ['bg', 'bg2', 'pri', 'priInk', 'sec', 'secInk', 'accent', 'paper', 'ink', 'soft', 'line'].forEach((k) => r.setProperty(`--${k}`, t[k]));
  const d = document.documentElement.dataset;
  d.theme = key;
  d.plain = t.plain ? '1' : '';
  d.dark = t.dark ? '1' : '';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', t.bg);
}

// ---------- 字體（整個情侶空間共用）----------
export const FONT_SIZES = { s: ['小', 14], m: ['標準', 16], l: ['大', 18], xl: ['特大', 20] };
export const FONT_FAMILIES = {
  noto: { name: '思源黑體', css: "'Noto Sans TC'", url: '' },
  huninn: { name: '粉圓', css: "'Huninn'", url: 'Huninn' },
  round: { name: '圓體', css: "'Chiron GoRound TC'", url: 'Chiron+GoRound+TC:wght@500;700;900' },
  iansui: { name: '芫荽', css: "'Iansui'", url: 'Iansui' },
  wenkai: { name: '文楷', css: "'LXGW WenKai TC'", url: 'LXGW+WenKai+TC:wght@400;700' },
  system: { name: '系統字型', css: "-apple-system, 'PingFang TC', 'Microsoft JhengHei'", url: '' },
};
export function applyFont(family = 'huninn', size = 'm') {
  const f = FONT_FAMILIES[family] || FONT_FAMILIES.huninn;
  if (f.url && !document.getElementById('font-' + family)) {
    const l = document.createElement('link');
    l.id = 'font-' + family;
    l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${f.url}&display=swap`;
    document.head.appendChild(l);
  }
  const r = document.documentElement.style;
  r.setProperty('--font', `${f.css}, 'Noto Sans TC', -apple-system, 'PingFang TC', 'Microsoft JhengHei', sans-serif`);
  r.fontSize = `${(FONT_SIZES[size] || FONT_SIZES.m)[1]}px`;
}

// ---------- 調色盤 ----------
export const SWATCHES = [
  '#FF8FAB', '#F7B8D0', '#F58B8B', '#F9A86B', '#FFD97D', '#C5E384',
  '#9AD7C9', '#7FD1C7', '#8EC5E8', '#A9B8F0', '#B9A3E3', '#C9A27E',
];

// ---------- 雜項 ----------
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const t = document.createElement('textarea');
    t.value = text; document.body.appendChild(t); t.select();
    const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}

export function download(name, text, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---------- 照片壓縮 ----------
// 照片直接存在 Firestore（免升級 Blaze 方案），所以先在瀏覽器壓縮：
// 大圖最長邊 1600px、控制在約 700KB 以內；縮圖 320px 存在日記本身，列表載入很快
function loadImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { res(img); URL.revokeObjectURL(url); };
    img.onerror = () => { rej(new Error('無法讀取這張圖片')); URL.revokeObjectURL(url); };
    img.src = url;
  });
}
function draw(img, max, quality) {
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return { data: c.toDataURL('image/jpeg', quality), w, h };
}
// 頭貼：置中裁成正方形 256px
export async function compressAvatar(file) {
  const img = await loadImage(file);
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 256, 256);
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 256, 256);
  return c.toDataURL('image/jpeg', 0.85);
}

export async function compressImage(file) {
  const img = await loadImage(file);
  let max = 1600, q = 0.82, full = draw(img, max, q);
  while (full.data.length > 950000 && max > 600) {
    if (q > 0.62) q -= 0.08; else max -= 200;
    full = draw(img, max, q);
  }
  const thumb = draw(img, 320, 0.7);
  return { full: full.data, thumb: thumb.data, w: full.w, h: full.h };
}
