import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, PenLine, Heart, CalendarDays, Grid3x3 } from 'lucide-react';
import { Avatar, Seg, Empty, IconBadge } from '../components/ui.jsx';
import { DiaryCard } from '../components/Diary.jsx';
import { Sticker } from '../lib/stickers.jsx';
import { buildEvents, markedDays } from '../lib/events.js';
import { daysInMonth, fmtDate, fmtLong, pad, todayKey, togetherDays, weekday, WEEK } from '../lib/utils.js';

export default function Home({ s, focus, onWrite, onEdit, onPhoto, toast, go }) {
  const today = todayKey();
  const [mode, setMode] = useState('month');
  const [ym, setYm] = useState(() => ({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) }));
  const [sel, setSel] = useState(today);
  useEffect(() => {
    if (!focus) return;
    setMode('month'); setSel(focus.date);
    setYm({ y: Number(focus.date.slice(0, 4)), m: Number(focus.date.slice(5, 7)) });
  }, [focus]);
  // 從提醒或照片點進來：捲到那篇日記（每次只捲一次）
  const scrolled = useRef(0);
  useEffect(() => {
    if (!focus?.id || scrolled.current === focus.t) return;
    const el = document.getElementById(`diary-${focus.id}`);
    if (el) { scrolled.current = focus.t; el.scrollIntoView({ block: 'start' }); }
  });

  const byDay = useMemo(() => {
    const map = {};
    [...s.diaries].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)).forEach((d) => (map[d.date] ||= []).push(d));
    return map;
  }, [s.diaries]);
  const marks = useMemo(() => markedDays({ couple: s.couple, anniversaries: s.anniversaries, year: ym.y }), [s.couple, s.anniversaries, ym.y]);
  const events = useMemo(() => buildEvents({ couple: s.couple, anniversaries: s.anniversaries }), [s.couple, s.anniversaries]);

  const move = (n) => setYm(({ y, m }) => (mode === 'year' ? { y: y + n, m } : { y: m + n > 12 ? y + 1 : m + n < 1 ? y - 1 : y, m: ((m + n + 11) % 12) + 1 }));
  const goToday = () => { setYm({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) }); setSel(today); };
  const isThisPeriod = mode === 'year' ? ym.y === Number(today.slice(0, 4)) : today.startsWith(`${ym.y}-${pad(ym.m)}`);

  const dayList = byDay[sel] || [];
  const monthCount = Object.keys(byDay).filter((k) => k.startsWith(`${ym.y}-${pad(ym.m)}`)).length;

  const calendar = (
    <section className="card cal-card">
      <div className="cal-head">
        <div className="period-nav">
          <button className="icon-btn plain" onClick={() => move(-1)} aria-label="上一個"><ChevronLeft size={22} strokeWidth={2.8} /></button>
          <span className="num">{mode === 'year' ? `${ym.y}` : `${ym.y} · ${ym.m}月`}</span>
          <button className="icon-btn plain" onClick={() => move(1)} aria-label="下一個"><ChevronRight size={22} strokeWidth={2.8} /></button>
          {!isThisPeriod && <button className="chip" onClick={goToday}>今天</button>}
        </div>
        <Seg value={mode} onChange={setMode} className="small" options={[['month', <><CalendarDays size={15} /> 月曆</>], ['year', <><Grid3x3 size={15} /> 年曆</>]]} />
      </div>
      {mode === 'month'
        ? <MonthGrid y={ym.y} m={ym.m} byDay={byDay} marks={marks} sel={sel} today={today} onPick={setSel} />
        : <YearGrid y={ym.y} byDay={byDay} marks={marks} today={today} onPick={(k) => { setYm({ y: ym.y, m: Number(k.slice(5, 7)) }); setSel(k); setMode('month'); }} />}
      {mode === 'month' && <p className="cal-foot muted">這個月寫了 <b>{monthCount}</b> 天日記 · 點日期看當天</p>}
    </section>
  );

  const dayPanel = mode === 'month' && (
    <section className="day-panel">
      <div className="day-panel-head">
        <div>
          <h3>{fmtLong(sel)}</h3>
          <small className="muted">{weekday(sel)}{s.couple.startDate && sel >= s.couple.startDate ? ` · 在一起第 ${togetherDays(s.couple.startDate, sel)} 天` : ''}</small>
        </div>
        <button className="pill-btn" onClick={() => onWrite(sel)}><PenLine size={16} strokeWidth={2.6} /> 寫日記</button>
      </div>
      {marks[sel] && <div className="mark-row">{marks[sel].map((t) => <span key={t} className="mark-chip"><Heart size={13} fill="currentColor" /> {t}</span>)}</div>}
      <DayHabits s={s} date={sel} />
      {dayList.length
        ? <div className="diary-list">{dayList.map((d) => <DiaryCard key={d.id} s={s} d={d} onEdit={onEdit} onPhoto={onPhoto} toast={toast} showDate={false} />)}</div>
        : <Empty sticker={sel > today ? 'moon' : 'mood-wink'}>{sel > today ? '這天還沒到喔' : '這天還沒有日記'}</Empty>}
    </section>
  );

  return (
    <div className="home">
      <CoupleStrip s={s} events={events} onEvents={() => go('events')} />
      <div className="home-grid">
        <div className="home-main">{calendar}</div>
        <div className="home-side">{dayPanel}</div>
      </div>
    </div>
  );
}

// ---------- 在一起幾天（精簡橫條）----------
function CoupleStrip({ s, events, onEvents }) {
  const c = s.couple;
  const me = s.profileOf(s.me);
  const partner = s.partnerId ? s.profileOf(s.partnerId) : null;
  const n = togetherDays(c.startDate);
  const next = events[0];
  return (
    <section className="couple-strip">
      <div className="strip-avatars">
        <Avatar p={me} size={38} />
        <Heart className="strip-heart" size={16} fill="currentColor" strokeWidth={0} />
        {partner ? <Avatar p={partner} size={38} /> : <span className="avatar ghost" style={{ width: 38, height: 38 }}>?</span>}
      </div>
      <div className="strip-text grow">
        <b>在一起第 <span className="num">{n.toLocaleString()}</span> 天</b>
        <small className="muted">共 {(n * 24).toLocaleString()} 小時 · 從 {fmtDate(c.startDate)} 開始</small>
      </div>
      {next && (
        <button className="strip-next" onClick={onEvents}>
          <Sticker name={next.sticker} size={22} />
          <span><b>{next.title}</b><small>{next.daysLeft ? `還有 ${next.daysLeft} 天` : '就是今天'}</small></span>
        </button>
      )}
    </section>
  );
}

// ---------- 月曆 ----------
function MonthGrid({ y, m, byDay, marks, sel, today, onPick }) {
  const dim = daysInMonth(y, m);
  const first = new Date(y, m - 1, 1).getDay();
  const cells = [...Array(first).fill(null), ...Array.from({ length: dim }, (_, i) => `${y}-${pad(m)}-${pad(i + 1)}`)];
  return (
    <div className="month-grid">
      {WEEK.map((w) => <div key={w} className="cal-w">{w}</div>)}
      {cells.map((k, i) => {
        if (!k) return <div key={'e' + i} />;
        const list = byDay[k] || [];
        const stickers = [...new Map(list.map((d) => [d.author, d.sticker])).values()].slice(0, 2);
        return (
          <button key={k} className={`cal-d ${k === sel ? 'sel' : ''} ${k === today ? 'today' : ''} ${k > today ? 'future' : ''}`} onClick={() => onPick(k)} title={marks[k]?.join('、')}>
            <span className="n num">{Number(k.slice(8))}</span>
            {marks[k] && <i className="mark-dot"><Heart size={9} fill="currentColor" strokeWidth={0} /></i>}
            <span className={`cal-stickers n${stickers.length}`}>{stickers.map((st, j) => <Sticker key={j} name={st} size={30} />)}</span>
            {list.some((d) => d.photos?.length) && <i className="photo-dot" />}
          </button>
        );
      })}
    </div>
  );
}

// ---------- 年曆 ----------
function YearGrid({ y, byDay, marks, today, onPick }) {
  return (
    <div className="year-grid">
      {Array.from({ length: 12 }, (_, mi) => {
        const m = mi + 1, dim = daysInMonth(y, m), first = new Date(y, mi, 1).getDay();
        const keys = Array.from({ length: dim }, (_, i) => `${y}-${pad(m)}-${pad(i + 1)}`);
        const count = keys.filter((k) => byDay[k]).length;
        return (
          <div key={m} className="mini-month">
            <div className="mini-head"><b className="num">{m}月</b>{count > 0 && <small>{count} 篇</small>}</div>
            <div className="mini-days">
              {WEEK.map((w) => <i key={w} className="mini-w">{w}</i>)}
              {Array.from({ length: first }, (_, i) => <span key={'e' + i} />)}
              {keys.map((k) => {
                const d = byDay[k]?.[0];
                return (
                  <button key={k} className={`mini-d ${k === today ? 'today' : ''} ${marks[k] ? 'marked' : ''} ${k > today ? 'future' : ''}`} onClick={() => onPick(k)} title={marks[k]?.join('、')}>
                    {d ? <Sticker name={d.sticker} size={20} /> : <span className="num">{Number(k.slice(8))}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------- 某天的打卡狀況（日曆下方）----------
function DayHabits({ s, date }) {
  const habits = [...s.habits].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const row = s.checksMap[date] || {};
  const done = habits.filter((h) => (row[h.id] || []).length);
  if (!done.length) return null;
  return (
    <div className="mark-row">
      {done.map((h) => (
        <span key={h.id} className="habit-chip done" style={{ '--hc': h.color }}><IconBadge icon={h.icon} color={h.color} size="xs" /> {h.name}{h.mode === 'each' && (row[h.id] || []).length > 1 ? ' ×2' : ''}</span>
      ))}
    </div>
  );
}
