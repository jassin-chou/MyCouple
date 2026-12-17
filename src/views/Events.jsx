import { useMemo, useState } from 'react';
import { Plus, Pencil, CalendarPlus, Download, Bell, BellOff, Trash2, Repeat } from 'lucide-react';
import { Sheet, StickerPicker, Toggle, Empty } from '../components/ui.jsx';
import { Sticker } from '../lib/stickers.jsx';
import { buildEvents, buildICS, googleCalendarUrl, nextYearly } from '../lib/events.js';
import { download, fmtDate, fmtLong, todayKey, togetherDays, weekday, ymdSince } from '../lib/utils.js';

const KIND = { milestone: '里程碑', custom: '紀念日', birthday: '生日', holiday: '情侶節日' };

export default function Events({ s, toast }) {
  const [edit, setEdit] = useState(null);
  const [filter, setFilter] = useState('all');
  const events = useMemo(() => buildEvents({ couple: s.couple, anniversaries: s.anniversaries }), [s.couple, s.anniversaries]);
  const c = s.couple;
  const n = togetherDays(c.startDate);
  const { y, m, d } = ymdSince(c.startDate);
  const shown = events.filter((e) => filter === 'all' || e.kind === filter);
  const custom = [...s.anniversaries].sort((a, b) => (a.date < b.date ? -1 : 1));
  const doneWishes = s.wishes.filter((w) => w.done).length;

  return (
    <div className="page events-page">
      <div className="page-head">
        <h1 className="page-title">紀念日</h1>
        <button className="pill-btn" onClick={() => setEdit({ title: '', date: todayKey(), repeat: 'yearly', sticker: 'heart' })}><Plus size={16} strokeWidth={3} /> 新增紀念日</button>
      </div>

      <div className="events-layout">
        <div className="events-main">
          <section className="card counter-card">
            <Sticker name="two-hearts" size={64} />
            <div className="grow">
              <small>我們在一起</small>
              <div className="counter-big"><span className="num">{n.toLocaleString()}</span> 天</div>
              <div className="counter-ymd">
                <span><b className="num">{y}</b>年</span><span><b className="num">{m}</b>個月</span><span><b className="num">{d}</b>天</span>
              </div>
              <small className="muted">從 {fmtLong(c.startDate)}（{weekday(c.startDate)}）開始 · 可在設定修改</small>
            </div>
          </section>
          <div className="fun-stats">
            <div><b className="num">{Math.max(0, n * 24).toLocaleString()}</b><small>小時</small></div>
            <div><b className="num">{s.diaries.length}</b><small>篇日記</small></div>
            <div><b className="num">{s.diaries.reduce((a, x) => a + (x.photos?.length || 0), 0)}</b><small>張照片</small></div>
            <div><b className="num">{doneWishes}</b><small>個願望達成</small></div>
          </div>

          <div className="chips-row">
            {[['all', '全部'], ['milestone', '里程碑'], ['custom', '紀念日'], ['birthday', '生日'], ['holiday', '情侶節日']].map(([k, l]) => (
              <button key={k} className={`chip ${filter === k ? 'on' : ''}`} onClick={() => setFilter(k)}>{l}</button>
            ))}
          </div>
          <section className="card event-list">
            <h3 className="card-title">即將到來</h3>
            {shown.length ? shown.map((e) => (
              <div key={e.id} className="event-row">
                <Sticker name={e.sticker} size={42} />
                <div className="grow">
                  <b>{e.title}{e.sub ? <small className="muted"> · {e.sub}</small> : ''}</b>
                  <small className="muted">{fmtDate(e.date)} {weekday(e.date)} · {KIND[e.kind]}</small>
                </div>
                {(e.kind === 'custom' || e.kind === 'birthday' || e.kind === 'milestone') && (
                  <a className="mini" href={googleCalendarUrl({ title: `💕 ${e.title}`, date: e.date, yearly: e.kind !== 'milestone' && e.raw?.repeat !== 'once' })} target="_blank" rel="noreferrer" title="加到 Google 日曆"><CalendarPlus size={15} /></a>
                )}
                <span className={`countdown ${e.daysLeft === 0 ? 'today' : e.daysLeft <= 7 ? 'soon' : ''}`}>{e.daysLeft === 0 ? '就是今天' : <>還有 <span className="num">{e.daysLeft}</span> 天</>}</span>
              </div>
            )) : <p className="muted center">一年內沒有這類日子</p>}
          </section>
        </div>

        <div className="events-side">
          <section className="card">
            <div className="card-title-row"><h3 className="card-title">我們的紀念日</h3><button className="link-btn" onClick={() => setEdit({ title: '', date: todayKey(), repeat: 'yearly', sticker: 'heart' })}>新增</button></div>
            {custom.length ? custom.map((a) => (
              <button key={a.id} className="event-row compact btn" onClick={() => setEdit(a)}>
                <Sticker name={a.sticker} size={34} />
                <div className="grow"><b>{a.title}</b><small className="muted">{fmtDate(a.date)} {a.repeat === 'yearly' ? <><Repeat size={11} /> 每年</> : '· 單次'}</small></div>
                <Pencil size={15} />
              </button>
            )) : <Empty sticker="letter">第一次約會、第一次旅行…<br />把重要的日子記下來</Empty>}
          </section>
          <RemindSettings s={s} toast={toast} events={events} />
        </div>
      </div>

      {edit && <AnniversaryEditor s={s} initial={edit} onClose={() => setEdit(null)} toast={toast} />}
    </div>
  );
}

function AnniversaryEditor({ s, initial, onClose, toast }) {
  const [a, setA] = useState(initial);
  const set = (p) => setA((x) => ({ ...x, ...p }));
  const save = async () => {
    if (!a.title.trim()) { toast('幫這個日子取個名字吧'); return; }
    await s.saveAnniversary({ ...a, title: a.title.trim() });
    toast('已儲存'); onClose();
  };
  const del = async () => {
    if (!confirm(`刪除「${a.title}」？`)) return;
    await s.deleteAnniversary(a.id); toast('已刪除'); onClose();
  };
  return (
    <Sheet title={a.id ? '編輯紀念日' : '新增紀念日'} onClose={onClose}>
      <div className="form">
        <div className="cat-preview"><Sticker name={a.sticker} size={56} /><input placeholder="例如：第一次約會" value={a.title} maxLength={30} onChange={(e) => set({ title: e.target.value })} /></div>
        <label>日期<input type="date" value={a.date} onChange={(e) => e.target.value && set({ date: e.target.value })} /></label>
        <label className="check-row"><span className="grow">每年重複<br /><small className="muted">下一次：{a.repeat === 'yearly' ? fmtDate(nextYearly(a.date) || a.date) : fmtDate(a.date)}</small></span><Toggle on={a.repeat === 'yearly'} onChange={(v) => set({ repeat: v ? 'yearly' : 'once' })} label="每年重複" /></label>
        <div className="label">貼圖</div>
        <StickerPicker value={a.sticker} onChange={(v) => set({ sticker: v })} compact />
        <button className="big-btn" onClick={save}>儲存</button>
        {a.id && <button className="big-btn danger" onClick={del}><Trash2 size={17} /> 刪除</button>}
      </div>
    </Sheet>
  );
}

// 提醒設定（每台裝置各自設定）
export function RemindSettings({ s, toast, events }) {
  const [days, setDays] = useState(() => JSON.parse(localStorage.getItem('mc-remind-days') || '[0,1,7]'));
  const [perm, setPerm] = useState(() => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission));
  const toggleDay = (d) => {
    const next = days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort((a, b) => a - b);
    setDays(next); localStorage.setItem('mc-remind-days', JSON.stringify(next));
  };
  const ask = async () => {
    if (perm === 'unsupported') { toast('這個瀏覽器不支援通知'); return; }
    const p = await Notification.requestPermission();
    setPerm(p);
    if (p === 'granted') new Notification('MyCouple 提醒已開啟 💕', { body: '紀念日快到時會提醒你', icon: './icon.svg' });
  };
  const exportIcs = () => {
    const c = s.couple;
    const items = [];
    if (c.startDate) items.push({ title: '💕 我們的交往紀念日', date: c.startDate, yearly: true });
    s.anniversaries.forEach((a) => items.push({ title: `💕 ${a.title}`, date: a.date, yearly: a.repeat === 'yearly' }));
    Object.entries(c.profiles || {}).forEach(([u, p]) => c.members.includes(u) && p.birthday && items.push({ title: `🎂 ${p.nickname || p.name} 生日`, date: p.birthday, yearly: true }));
    (events || []).filter((e) => e.kind === 'milestone' && e.id.startsWith('m')).forEach((e) => items.push({ title: `💕 ${e.title}`, date: e.date }));
    download('MyCouple-紀念日.ics', buildICS(items), 'text/calendar');
    toast('已下載，打開檔案即可匯入手機或 Google 日曆');
  };
  return (
    <section className="card remind-card">
      <h3 className="card-title">提醒</h3>
      <div className="row">
        {perm === 'granted' ? <Bell size={20} /> : <BellOff size={20} />}
        <div className="grow"><b>網頁通知</b><br /><small className="muted">{perm === 'granted' ? '已開啟（網頁開著時會跳通知）' : perm === 'denied' ? '已被封鎖，請到瀏覽器設定允許' : '開啟後，紀念日快到時會提醒'}</small></div>
        {perm !== 'granted' && perm !== 'denied' && <button className="pill-btn small" onClick={ask}>開啟</button>}
      </div>
      <div className="label">提前提醒</div>
      <div className="chips-row tight">
        {[[0, '當天'], [1, '前 1 天'], [3, '前 3 天'], [7, '前 7 天'], [14, '前 14 天']].map(([d, l]) => (
          <button key={d} className={`chip ${days.includes(d) ? 'on' : ''}`} onClick={() => toggleDay(d)}>{l}</button>
        ))}
      </div>
      <label className="check-row">
        <span className="grow"><b>情侶節日</b><br /><small className="muted">情人節、白色情人節、520、七夕、聖誕、跨年</small></span>
        <Toggle on={s.couple.holidays !== false} onChange={(v) => s.updateCouple({ holidays: v })} label="情侶節日" />
      </label>
      <div className="label">加到手機行事曆 <span className="muted">· 不開網頁也會準時提醒</span></div>
      <button className="big-btn alt" onClick={exportIcs}><Download size={17} /> 匯出全部紀念日（.ics）</button>
      <small className="muted">每個紀念日右邊的 <CalendarPlus size={12} /> 可以單獨加到 Google 日曆，並設定每年重複。</small>
    </section>
  );
}
