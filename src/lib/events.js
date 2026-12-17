// 紀念日、里程碑、情侶節日、生日 → 統一整理成「即將到來」清單
import { addDays, diffDays, pad, parseKey, todayKey, toKey } from './utils.js';

// 農曆日期 → 國曆（用瀏覽器內建的中國曆法，免外部資料）
const lunarFmt = (() => {
  try { return new Intl.DateTimeFormat('en-US-u-ca-chinese', { month: 'numeric', day: 'numeric' }); } catch { return null; }
})();
const lunarCache = {};
export function lunarToSolar(year, lm, ld) {
  const key = `${year}-${lm}-${ld}`;
  if (key in lunarCache) return lunarCache[key];
  let found = null;
  if (lunarFmt) {
    for (let d = new Date(year, 0, 1); d.getFullYear() === year; d.setDate(d.getDate() + 1)) {
      const p = lunarFmt.formatToParts(d);
      if (p.find((x) => x.type === 'month')?.value === String(lm) && p.find((x) => x.type === 'day')?.value === String(ld)) { found = toKey(d); break; }
    }
  }
  return (lunarCache[key] = found);
}

// 情侶相關節日
export const HOLIDAYS = [
  { id: 'valentine', title: '西洋情人節', md: '02-14', sticker: 'heart' },
  { id: 'white', title: '白色情人節', md: '03-14', sticker: 'candy' },
  { id: 'kiss', title: '520 我愛你', md: '05-20', sticker: 'two-hearts' },
  { id: 'qixi', title: '七夕情人節', lunar: [7, 7], sticker: 'star' },
  { id: 'xmas', title: '聖誕節', md: '12-25', sticker: 'gift' },
  { id: 'nye', title: '跨年夜', md: '12-31', sticker: 'moon' },
];

function holidayDate(h, year) {
  if (h.lunar) return lunarToSolar(year, h.lunar[0], h.lunar[1]);
  return `${year}-${h.md}`;
}

// 每年重複的日子，算出下一次（含今天）
export function nextYearly(origin, today = todayKey()) {
  const [, m, d] = origin.split('-').map(Number);
  const y0 = parseKey(today).getFullYear();
  for (const y of [y0, y0 + 1, y0 + 2]) {
    const dd = m === 2 && d === 29 && !(new Date(y, 1, 29).getMonth() === 1) ? 28 : d;
    const k = `${y}-${pad(m)}-${pad(dd)}`;
    if (k >= today) return k;
  }
  return null;
}

export function buildEvents({ couple, anniversaries = [], today = todayKey(), horizon = 400 }) {
  const out = [];
  const start = couple?.startDate;
  const push = (e) => {
    if (!e.date) return;
    const left = diffDays(today, e.date);
    if (left < 0 || left > horizon) return;
    out.push({ ...e, daysLeft: left });
  };

  if (start) {
    // 每 100 天
    const n = diffDays(start, today) + 1;
    for (let k = Math.max(1, Math.ceil(n / 100)); k <= Math.ceil(n / 100) + 3; k++) {
      push({ id: `m${k * 100}`, kind: 'milestone', title: `在一起 ${k * 100} 天`, date: addDays(start, k * 100 - 1), sticker: k % 10 === 0 ? 'ring' : 'two-hearts' });
    }
    // 每週年
    const next = nextYearly(start, today);
    if (next && next !== start) {
      const years = parseKey(next).getFullYear() - parseKey(start).getFullYear();
      push({ id: `y${years}`, kind: 'milestone', title: `交往 ${years} 週年`, date: next, sticker: 'cake' });
    }
  }

  anniversaries.forEach((a) => {
    if (!a.date) return;
    const date = a.repeat === 'yearly' ? nextYearly(a.date, today) : a.date;
    const years = a.repeat === 'yearly' && date ? parseKey(date).getFullYear() - parseKey(a.date).getFullYear() : 0;
    push({ id: 'a-' + a.id, kind: 'custom', title: a.title, date, sticker: a.sticker || 'heart', sub: years > 0 ? `第 ${years} 年` : '', raw: a });
  });

  Object.entries(couple?.profiles || {}).forEach(([uid, p]) => {
    if (couple.members?.includes(uid) && p.birthday) {
      push({ id: 'b-' + uid, kind: 'birthday', title: `${p.nickname || p.name || 'TA'} 的生日`, date: nextYearly(p.birthday, today), sticker: 'cake', uid });
    }
  });

  if (couple?.holidays !== false) {
    const y = parseKey(today).getFullYear();
    HOLIDAYS.forEach((h) => {
      [y, y + 1].forEach((yy) => push({ id: `h-${h.id}-${yy}`, kind: 'holiday', title: h.title, date: holidayDate(h, yy), sticker: h.sticker }));
    });
  }

  const seen = new Set();
  return out
    .sort((a, b) => a.daysLeft - b.daysLeft || a.title.localeCompare(b.title))
    .filter((e) => (seen.has(e.id) ? false : seen.add(e.id)));
}

// 某年所有「特別日子」→ 日曆上標記用 { 'YYYY-MM-DD': [title...] }
export function markedDays({ couple, anniversaries = [], year }) {
  const map = {};
  const add = (k, t) => { if (k && k.startsWith(String(year))) (map[k] ||= []).push(t); };
  const start = couple?.startDate;
  if (start) {
    for (let k = 100; k <= 20000; k += 100) {
      const d = addDays(start, k - 1);
      if (d > `${year}-12-31`) break;
      add(d, `在一起 ${k} 天`);
    }
    if (parseKey(start).getFullYear() < year) add(`${year}${start.slice(4)}`, `交往 ${year - parseKey(start).getFullYear()} 週年`);
    add(start, '在一起的第一天');
  }
  anniversaries.forEach((a) => {
    if (!a.date) return;
    if (a.repeat === 'yearly') add(`${year}${a.date.slice(4)}`, a.title); else add(a.date, a.title);
  });
  Object.entries(couple?.profiles || {}).forEach(([uid, p]) => {
    if (couple.members?.includes(uid) && p.birthday) add(`${year}${p.birthday.slice(4)}`, `${p.nickname || p.name} 生日`);
  });
  if (couple?.holidays !== false) HOLIDAYS.forEach((h) => add(holidayDate(h, year), h.title));
  return map;
}

// ---------- 加到行事曆 ----------
const compact = (k) => k.replace(/-/g, '');
export function googleCalendarUrl({ title, date, yearly, details = '' }) {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${compact(date)}/${compact(addDays(date, 1))}`,
    details: details || '來自 MyCouple 💕',
  });
  if (yearly) p.set('recur', 'RRULE:FREQ=YEARLY');
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

export function buildICS(items) {
  const esc = (s) => String(s).replace(/[,;\\]/g, (m) => '\\' + m).replace(/\n/g, '\\n');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MyCouple//TW', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:MyCouple 紀念日'];
  items.forEach((e, i) => {
    lines.push(
      'BEGIN:VEVENT',
      `UID:mycouple-${i}-${compact(e.date)}@mycouple`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(e.date)}`,
      `DTEND;VALUE=DATE:${compact(addDays(e.date, 1))}`,
      `SUMMARY:${esc(e.title)}`,
      ...(e.yearly ? ['RRULE:FREQ=YEARLY'] : []),
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, 'TRIGGER:-P1D', 'END:VALARM',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
