import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Check, PenLine, MapPin, Link2 } from 'lucide-react';
import { Sheet, IconPicker, Seg, Empty, Avatar, IconBadge } from '../components/ui.jsx';
import { fmtDate, todayKey } from '../lib/utils.js';

export const WISH_CATS = {
  place: { name: '想去的地方', icon: 'pin', color: '#FF8FAB' },
  travel: { name: '旅行', icon: 'plane', color: '#8EC5E8' },
  food: { name: '想吃的', icon: 'utensils', color: '#FFD97D' },
  experience: { name: '想一起做', icon: 'party', color: '#B9A3E3' },
  goal: { name: '共同目標', icon: 'target', color: '#9AD7C9' },
  other: { name: '其他', icon: 'sparkles', color: '#F9A86B' },
};

export default function Wishes({ s, toast, onDiary }) {
  const [cat, setCat] = useState('all');
  const [status, setStatus] = useState('todo');
  const [edit, setEdit] = useState(null);
  const [quick, setQuick] = useState('');
  const all = s.wishes;
  const done = all.filter((w) => w.done).length;
  const list = useMemo(() => all
    .filter((w) => cat === 'all' || w.cat === cat)
    .filter((w) => status === 'all' || (status === 'done' ? w.done : !w.done))
    .sort((a, b) => (a.done === b.done ? (a.done ? (b.doneDate || '').localeCompare(a.doneDate || '') : (b.createdAt || 0) - (a.createdAt || 0)) : a.done ? 1 : -1)), [all, cat, status]);

  const addQuick = async () => {
    if (!quick.trim()) return;
    const c = cat === 'all' ? 'place' : cat;
    await s.saveWish({ title: quick.trim(), cat: c, icon: WISH_CATS[c].icon, note: '', done: false, createdBy: s.me });
    setQuick(''); toast('加進願望清單了！');
  };
  const toggle = async (w) => {
    await s.saveWish({ ...w, done: !w.done, doneDate: w.done ? '' : todayKey(), doneBy: w.done ? '' : s.me });
    if (!w.done) toast('🎉 達成一個願望！');
  };

  return (
    <div className="page wishes-page">
      <div className="page-head">
        <h1 className="page-title">願望清單</h1>
        <button className="pill-btn" onClick={() => setEdit({ title: '', cat: cat === 'all' ? 'place' : cat, icon: WISH_CATS[cat === 'all' ? 'place' : cat].icon, note: '', link: '', done: false, createdBy: s.me })}><Plus size={16} strokeWidth={3} /> 新增</button>
      </div>

      <section className="card wish-progress">
        <div className="grow">
          <b>一起完成了 <span className="num">{done}</span> / <span className="num">{all.length}</span> 個願望</b>
          <span className="bar"><i style={{ width: `${all.length ? (done / all.length) * 100 : 0}%` }} /></span>
        </div>
        <div className="quick-add">
          <input placeholder="說好要一起去／一起完成的事…" value={quick} maxLength={40} onChange={(e) => setQuick(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && addQuick()} />
          <button className="icon-btn active" onClick={addQuick} aria-label="新增"><Plus size={20} strokeWidth={3} /></button>
        </div>
      </section>

      <div className="toolbar">
        <Seg value={status} onChange={setStatus} options={[['todo', '還沒完成'], ['done', '已完成'], ['all', '全部']]} />
      </div>
      <div className="chips-row">
        <button className={`chip ${cat === 'all' ? 'on' : ''}`} onClick={() => setCat('all')}>全部</button>
        {Object.entries(WISH_CATS).map(([k, c]) => (
          <button key={k} className={`chip ${cat === k ? 'on' : ''}`} onClick={() => setCat(k)}>
            <IconBadge icon={c.icon} color={c.color} size="xs" /> {c.name} <small>{all.filter((w) => w.cat === k).length}</small>
          </button>
        ))}
      </div>

      {list.length ? (
        <div className="wish-grid">
          {list.map((w) => {
            const c = WISH_CATS[w.cat] || WISH_CATS.other;
            return (
              <div key={w.id} className={`wish-card ${w.done ? 'done' : ''}`}>
                <button className={`wish-check ${w.done ? 'on' : ''}`} onClick={() => toggle(w)} aria-label={w.done ? '取消完成' : '完成'}>{w.done && <Check size={20} strokeWidth={3.6} />}</button>
                <IconBadge icon={w.icon || c.icon} color={c.color} />
                <div className="grow">
                  <b>{w.title}</b>
                  {w.note && <p>{w.note}</p>}
                  <small className="muted"><Avatar p={s.profileOf(w.createdBy)} size={16} /> {c.name}{w.done && w.doneDate ? ` · ${fmtDate(w.doneDate)} 達成` : ''}</small>
                  {w.link && <a className="wish-link" href={w.link} target="_blank" rel="noreferrer"><Link2 size={13} /> 連結</a>}
                </div>
                <div className="card-actions col">
                  <button className="mini" onClick={() => setEdit(w)} aria-label="編輯"><Pencil size={15} /></button>
                  {w.done && <button className="mini alt" onClick={() => onDiary(w)} title="寫成日記" aria-label="寫成日記"><PenLine size={15} /></button>}
                </div>
                {w.done && <span className="stamp">達成！</span>}
              </div>
            );
          })}
        </div>
      ) : (
        <Empty sticker={status === 'done' ? 'sparkles' : 'suitcase'}>{status === 'done' ? '還沒有完成的願望，一起加油！' : '把說好要一起去的地方、一起完成的目標記下來吧'}</Empty>
      )}

      {edit && <WishEditor s={s} initial={edit} onClose={() => setEdit(null)} toast={toast} />}
    </div>
  );
}

function WishEditor({ s, initial, onClose, toast }) {
  const [w, setW] = useState(initial);
  const set = (p) => setW((x) => ({ ...x, ...p }));
  const c = WISH_CATS[w.cat] || WISH_CATS.other;
  const save = async () => {
    if (!w.title.trim()) { toast('寫下願望的名稱吧'); return; }
    await s.saveWish({ ...w, title: w.title.trim(), note: (w.note || '').trim(), link: (w.link || '').trim() });
    toast('已儲存'); onClose();
  };
  const del = async () => {
    if (!confirm(`刪除「${w.title}」？`)) return;
    await s.deleteWish(w.id); toast('已刪除'); onClose();
  };
  return (
    <Sheet title={w.id ? '編輯願望' : '新增願望'} onClose={onClose}>
      <div className="form">
        <div className="cat-preview"><IconBadge icon={w.icon || c.icon} color={c.color} size="lg" /><input placeholder="例如：去北海道看雪" value={w.title} maxLength={40} onChange={(e) => set({ title: e.target.value })} /></div>
        <div className="label">分類</div>
        <div className="chips-row tight wrap">
          {Object.entries(WISH_CATS).map(([k, x]) => (
            <button key={k} className={`chip ${w.cat === k ? 'on' : ''}`} onClick={() => set({ cat: k, icon: x.icon })}><IconBadge icon={x.icon} color={x.color} size="xs" /> {x.name}</button>
          ))}
        </div>
        <label>備註<textarea rows={3} placeholder="為什麼想去、預計什麼時候…" value={w.note || ''} onChange={(e) => set({ note: e.target.value })} /></label>
        <label><span><MapPin size={13} /> 連結（地圖、網站，可不填）</span><input type="url" placeholder="https://" value={w.link || ''} onChange={(e) => set({ link: e.target.value })} /></label>
        <div className="label">圖示</div>
        <IconPicker value={w.icon} color={c.color} onChange={(v) => set({ icon: v })} />
        <button className="big-btn" onClick={save}>儲存</button>
        {w.id && <button className="big-btn danger" onClick={del}><Trash2 size={17} /> 刪除</button>}
      </div>
    </Sheet>
  );
}
