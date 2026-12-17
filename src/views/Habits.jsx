import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Check, Settings2, Plus, ArrowUp, ArrowDown, Pencil, Trash2 } from 'lucide-react';
import { Seg, Sheet, IconBadge, IconPicker, Swatches, Empty, Avatar } from '../components/ui.jsx';
import { addDays, daysInMonth, pad, todayKey, weekStart, WEEK, parseKey, fmtDate } from '../lib/utils.js';

const WEEK_MON = ['一', '二', '三', '四', '五', '六', '日'];

export default function Habits({ s, toast }) {
  const today = todayKey();
  const [range, setRange] = useState('week');
  const [anchor, setAnchor] = useState(today);
  const [manage, setManage] = useState(false);
  const habits = useMemo(() => [...s.habits].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)), [s.habits]);
  const members = [s.me, s.partnerId].filter(Boolean);

  const days = useMemo(() => {
    if (range === 'week') { const st = weekStart(anchor); return Array.from({ length: 7 }, (_, i) => addDays(st, i)); }
    const y = Number(anchor.slice(0, 4)), m = Number(anchor.slice(5, 7));
    if (range === 'month') return Array.from({ length: daysInMonth(y, m) }, (_, i) => `${y}-${pad(m)}-${pad(i + 1)}`);
    const out = []; for (let k = `${y}-01-01`; k <= `${y}-12-31`; k = addDays(k, 1)) out.push(k); return out;
  }, [range, anchor]);

  const val = (h, k) => {
    const arr = s.checksMap[k]?.[h.id] || [];
    if (h.mode === 'together') return arr.length ? 1 : 0;
    return arr.filter((u) => members.includes(u)).length / members.length;
  };

  const stats = useMemo(() => {
    const past = days.filter((k) => k <= today);
    let sum = 0, perfect = 0, total = 0, streak = 0, best = 0;
    past.forEach((k) => {
      let dayAll = habits.length > 0, any = false;
      habits.forEach((h) => {
        const v = val(h, k); sum += v; if (v < 1) dayAll = false; if (v > 0) any = true;
        const arr = s.checksMap[k]?.[h.id] || [];
        total += h.mode === 'together' ? (arr.length ? 1 : 0) : arr.length;
      });
      if (dayAll) perfect++;
      streak = any ? streak + 1 : 0; best = Math.max(best, streak);
    });
    const rate = past.length && habits.length ? Math.round((sum / (past.length * habits.length)) * 100) : 0;
    return { rate, perfect, total, best };
  }, [days, habits, s.checksMap, today]); // eslint-disable-line

  const move = (n) => {
    if (range === 'week') setAnchor(addDays(anchor, 7 * n));
    else if (range === 'month') { const d = parseKey(anchor); d.setDate(1); d.setMonth(d.getMonth() + n); setAnchor(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-01`); }
    else setAnchor(`${Number(anchor.slice(0, 4)) + n}-01-01`);
  };
  const label = range === 'week' ? `${fmtDate(days[0], false)} – ${fmtDate(days[6], false)}` : range === 'month' ? `${anchor.slice(0, 4)} 年 ${Number(anchor.slice(5, 7))} 月` : `${anchor.slice(0, 4)} 年`;
  const toggle = (k, h) => {
    if (k > today) { toast('還沒到這天喔'); return; }
    s.toggleCheck(k, h);
  };

  return (
    <div className="page habits-page">
      <div className="page-head">
        <h1 className="page-title">一起打卡</h1>
        <button className="pill-btn" onClick={() => setManage(true)}><Settings2 size={16} strokeWidth={2.6} /> 管理項目</button>
      </div>
      <div className="toolbar">
        <Seg value={range} onChange={(r) => { setRange(r); setAnchor(today); }} options={[['week', '週報表'], ['month', '月報表'], ['year', '年報表']]} />
        <div className="period-nav">
          <button className="icon-btn plain" onClick={() => move(-1)} aria-label="上一期"><ChevronLeft size={22} strokeWidth={2.8} /></button>
          <span className="num">{label}</span>
          <button className="icon-btn plain" onClick={() => move(1)} aria-label="下一期"><ChevronRight size={22} strokeWidth={2.8} /></button>
        </div>
      </div>

      {!habits.length ? (
        <Empty sticker="workout" action={<button className="big-btn" onClick={() => setManage(true)}>新增打卡項目</button>}>還沒有打卡項目</Empty>
      ) : (
        <>
          <div className="habit-board card">
            <div className="board-title">
              <span><span className="board-deco">♥</span> Habit Tracker <span className="board-deco">♥</span></span>
              <small className="num">{label}</small>
            </div>
            {range !== 'year' ? (
              <div className={`habit-grid-wrap ${range}`}>
                <div className="habit-grid" style={{ gridTemplateColumns: `minmax(${range === 'week' ? 110 : 112}px, 1.4fr) repeat(${days.length}, ${range === 'week' ? 'minmax(34px, 1fr)' : '24px'})` }}>
                  <div className="hg-corner" />
                  {days.map((k) => (
                    <div key={k} className={`hg-day ${k === today ? 'today' : ''}`}>
                      {range === 'week' ? <><b>{WEEK_MON[(parseKey(k).getDay() + 6) % 7]}</b><small className="num">{Number(k.slice(8))}</small></> : <small className="num">{Number(k.slice(8))}</small>}
                    </div>
                  ))}
                  {habits.map((h) => (
                    <HabitRow key={h.id} h={h} days={days} s={s} today={today} onToggle={toggle} small={range === 'month'} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="year-habits">
                {habits.map((h) => <YearHeat key={h.id} h={h} days={days} val={val} today={today} />)}
              </div>
            )}
            <div className="legend">
              <span><i className="lg each"><b /><b /></i> 各自打卡：左半是我、右半是{s.partnerId ? s.profileOf(s.partnerId).name : 'TA'}</span>
              <span><i className="lg full" /> 一起完成：任一人打卡就算</span>
            </div>
          </div>

          <div className="stat-row">
            <div className="stat"><b className="num" style={{ color: 'var(--priInk)' }}>{stats.rate}<small>%</small></b><span>打卡率</span></div>
            <div className="stat"><b className="num" style={{ color: 'var(--secInk)' }}>{stats.perfect}<small>天</small></b><span>完美打卡</span></div>
            <div className="stat"><b className="num" style={{ color: '#2FB37A' }}>{stats.total}</b><span>總完成數</span></div>
            <div className="stat"><b className="num" style={{ color: '#E8913A' }}>{stats.best}<small>天</small></b><span>最高連續</span></div>
          </div>
        </>
      )}

      {manage && <ManageHabits s={s} habits={habits} onClose={() => setManage(false)} toast={toast} />}
    </div>
  );
}

function HabitRow({ h, days, s, today, onToggle, small }) {
  return (
    <>
      <div className="hg-name"><IconBadge icon={h.icon} color={h.color} size="sm" /><span>{h.name}</span></div>
      {days.map((k) => {
        const arr = s.checksMap[k]?.[h.id] || [];
        const future = k > today;
        if (h.mode === 'together') {
          const on = arr.length > 0;
          return (
            <button key={k} className={`hcell ${on ? 'on' : ''} ${future ? 'future' : ''} ${small ? 'sm' : ''}`} style={on ? { background: h.color } : undefined} onClick={() => onToggle(k, h)} aria-label={`${h.name} ${k}`}>
              {on && !small && <Check size={16} strokeWidth={3.4} />}
            </button>
          );
        }
        const me = arr.includes(s.me), pt = s.partnerId && arr.includes(s.partnerId);
        return (
          <button key={k} className={`hcell split ${future ? 'future' : ''} ${small ? 'sm' : ''} ${me && pt ? 'both' : ''}`} onClick={() => onToggle(k, h)} aria-label={`${h.name} ${k}`}>
            <i style={me ? { background: h.color } : undefined} />
            <i style={pt ? { background: h.color } : undefined} />
          </button>
        );
      })}
    </>
  );
}

function YearHeat({ h, days, val, today }) {
  const first = days[0];
  const lead = (parseKey(first).getDay() + 6) % 7;
  const cells = [...Array(lead).fill(null), ...days];
  const cols = Math.ceil(cells.length / 7);
  let count = 0;
  days.forEach((k) => { if (val(h, k) > 0) count++; });
  return (
    <div className="year-heat">
      <div className="hg-name"><IconBadge icon={h.icon} color={h.color} size="sm" /><span>{h.name}</span><small className="muted">共 {count} 天</small></div>
      <div className="heat-scroll">
        <div className="heat" style={{ gridTemplateColumns: `repeat(${cols}, 11px)` }}>
          {cells.map((k, i) => {
            if (!k) return <i key={'e' + i} className="blank" />;
            const v = val(h, k);
            return <i key={k} title={`${k}${v ? ' ✓' : ''}`} className={k > today ? 'future' : ''} style={v ? { background: h.color, opacity: v < 1 ? 0.5 : 1 } : undefined} />;
          })}
        </div>
      </div>
    </div>
  );
}

function ManageHabits({ s, habits, onClose, toast }) {
  const [edit, setEdit] = useState(null);
  const move = (i, d) => {
    const ids = habits.map((h) => h.id);
    const j = i + d; if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    s.reorderHabits(ids);
  };
  if (edit) return <HabitEditor s={s} initial={edit} onClose={() => setEdit(null)} toast={toast} />;
  return (
    <Sheet title="打卡項目" onClose={onClose}>
      <p className="muted">想一起養成的習慣、每天想為對方做的小事都可以加進來。</p>
      <div className="list-card">
        {habits.map((h, i) => (
          <div key={h.id} className="row">
            <IconBadge icon={h.icon} color={h.color} />
            <div className="grow"><b>{h.name}</b><br /><small className="muted">{h.mode === 'together' ? '一起完成' : '各自打卡'}</small></div>
            <button className="mini" onClick={() => move(i, -1)} disabled={i === 0} aria-label="上移"><ArrowUp size={15} /></button>
            <button className="mini" onClick={() => move(i, 1)} disabled={i === habits.length - 1} aria-label="下移"><ArrowDown size={15} /></button>
            <button className="mini" onClick={() => setEdit(h)} aria-label="編輯"><Pencil size={15} /></button>
          </div>
        ))}
      </div>
      <button className="big-btn" onClick={() => setEdit({ name: '', icon: 'heart', color: '#FF8FAB', mode: 'each' })}><Plus size={18} strokeWidth={3} /> 新增項目</button>
    </Sheet>
  );
}

function HabitEditor({ s, initial, onClose, toast }) {
  const [h, setH] = useState(initial);
  const set = (p) => setH((x) => ({ ...x, ...p }));
  const save = async () => {
    if (!h.name.trim()) { toast('幫這個項目取個名字吧'); return; }
    await s.saveHabit({ ...h, name: h.name.trim() });
    toast('已儲存'); onClose();
  };
  const del = async () => {
    if (!confirm(`刪除「${h.name}」？過去的打卡紀錄也不會再顯示`)) return;
    await s.deleteHabit(h.id); toast('已刪除'); onClose();
  };
  return (
    <Sheet title={h.id ? '編輯項目' : '新增打卡項目'} onClose={onClose}>
      <div className="form">
        <div className="cat-preview"><IconBadge icon={h.icon} color={h.color} size="lg" /><input placeholder="例如：說晚安、一起散步" value={h.name} maxLength={20} onChange={(e) => set({ name: e.target.value })} /></div>
        <div className="label">打卡方式</div>
        <Seg value={h.mode} onChange={(v) => set({ mode: v })} className="wide" options={[['each', <><Avatar p={s.profileOf(s.me)} size={20} /> 各自打卡</>], ['together', '♡ 一起完成']]} />
        <small className="muted">{h.mode === 'each' ? '兩個人各自勾選，格子左右兩半分別代表你們' : '任何一人打勾就算兩個人一起完成'}</small>
        <div className="label">顏色</div>
        <Swatches value={h.color} onChange={(c) => set({ color: c })} />
        <div className="label">圖示</div>
        <IconPicker value={h.icon} color={h.color} onChange={(v) => set({ icon: v })} />
        <button className="big-btn" onClick={save}>儲存</button>
        {h.id && <button className="big-btn danger" onClick={del}><Trash2 size={17} /> 刪除這個項目</button>}
      </div>
    </Sheet>
  );
}

export { WEEK };
