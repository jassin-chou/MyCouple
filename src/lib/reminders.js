// 站內提醒：另一半對「我的日記」按愛心或留言，而且我還沒按「知道了」
// 提醒直接從日記資料算出來，所以對方收回愛心、刪留言時，提醒也會跟著消失
const SINCE = Date.UTC(2026, 11, 23, 16); // 功能上線前的舊互動不提醒

export function buildReminders({ diaries, me, seen = [] }) {
  const known = new Set(seen);
  const list = [];
  diaries.filter((d) => d.author === me).forEach((d) => {
    // 舊資料的愛心只存 true（沒有時間），略過
    Object.entries(d.reactions || {}).forEach(([uid, at]) => {
      if (uid !== me && typeof at === 'number') list.push({ key: `like:${d.id}:${at}`, type: 'like', uid, at, diary: d });
    });
    (d.comments || []).forEach((c) => {
      if (c.uid !== me) list.push({ key: `comment:${d.id}:${c.at}`, type: 'comment', uid: c.uid, at: c.at, text: c.text, diary: d });
    });
  });
  return list.filter((r) => r.at >= SINCE && !known.has(r.key)).sort((a, b) => b.at - a.at);
}
