import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Sheet, StickerPicker, Toggle } from '../components/ui.jsx';
import { Sticker } from '../lib/stickers.jsx';
import { buildEvents, nextYearly } from '../lib/events.js';
import { diffDays, fmtDate, fmtLong, todayKey, togetherDays, weekday, ymdSince } from '../lib/utils.js';

const KIND = { milestone: '里程碑', custom: '紀念日', birthday: '生日', holiday: '情侶節日' };

export default function Events({ s, toast }) {
  const [edit, setEdit] = useState(null);
  const [filter, setFilter] = useState('all');
  const today = todayKey();
  const events = useMemo(() => {
    const list = buildEvents({ couple: s.couple, anniversaries: s.anniversaries });
    // 已經過去的單次紀念日也列出來（才能編輯／刪除）
    const past = s.anniversaries
      .filter((a) => a.repeat !== 'yearly' && a.date && a.date < today)
      .map((a) => ({ id: 'a-' + a.id, kind: 'custom', title: a.title, date: a.date, sticker: a.sticker || 'heart', daysLeft: diffDays(today, a.date), raw: a }));
    return [...list, ...past.sort((a, b) => (a.date < b.date ? 1 : -1))];
  }, [s.couple, s.anniversaries, today]);
  const c = s.couple;
  const n = togetherDays(c.startDate);
  const { y, m, d } = ymdSince(c.startDate);
  const shown = events.filter((e) => filter === 'all' || e.kind === filter);
  const blank = { title: '', date: today, repeat: 'yearly', sticker: 'heart' };

  return (
    <div className="page events-page">
      <div className="page-head">
        <h1 className="page-title">紀念日</h1>
        <button className="pill-btn" onClick={() => setEdit(blank)}><Plus size={16} strokeWidth={3} /> 新增紀念日</button>
      </div>

      <section className="card counter-card">
        <Sticker name="two-hearts" size={64} />
        <div className="grow">
          <small>我們在一起</small>
          <div className="counter-big"><span className="num">{n.toLocaleString()}</span> 天</div>
          <div className="counter-ymd">
            <span><b className="num">{y}</b>年</span><span><b className="num">{m}</b>個月</span><span><b className="num">{d}</b>天</span>
            <span className="counter-hours">共 <b className="num">{(n * 24).toLocaleString()}</b> 小時</span>
          </div>
          <small className="muted">從 {fmtLong(c.startDate)}（{weekday(c.startDate)}）開始 · 可在設定修改</small>
        </div>
      </section>

      <div className="chips-row">
        {[['all', '全部'], ['milestone', '里程碑'], ['custom', '紀念日'], ['birthday', '生日'], ['holiday', '情侶節日']].map(([k, l]) => (
          <button key={k} className={`chip ${filter === k ? 'on' : ''}`} onClick={() => setFilter(k)}>{l}</button>
        ))}
      </div>
      <section className="card event-list">
        {shown.length ? shown.map((e) => {
          const editable = e.kind === 'custom';
          const Row = editable ? 'button' : 'div';
          return (
            <Row key={e.id} className={`event-row ${editable ? 'btn' : ''}`} onClick={editable ? () => setEdit(e.raw) : undefined}>
              <Sticker name={e.sticker} size={42} />
              <div className="grow">
                <b>{e.title}{e.sub ? <small className="muted"> · {e.sub}</small> : ''}</b>
                <small className="muted">{fmtDate(e.date)} {weekday(e.date)} · {KIND[e.kind]}{editable && e.raw?.repeat === 'yearly' ? '・每年' : ''}</small>
              </div>
              {editable && <Pencil size={15} className="edit-hint" />}
              <span className={`countdown ${e.daysLeft === 0 ? 'today' : e.daysLeft > 0 && e.daysLeft <= 7 ? 'soon' : ''} ${e.daysLeft < 0 ? 'past' : ''}`}>
                {e.daysLeft === 0 ? '就是今天' : e.daysLeft > 0 ? <>還有 <span className="num">{e.daysLeft}</span> 天</> : <>已過 <span className="num">{-e.daysLeft}</span> 天</>}
              </span>
            </Row>
          );
        }) : (
          <p className="muted center">{filter === 'custom' ? '還沒有自訂紀念日，按右上角「新增紀念日」' : '一年內沒有這類日子'}</p>
        )}
      </section>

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
