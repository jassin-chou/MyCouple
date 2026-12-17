import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, PenLine, Heart, Sparkles, CalendarDays, Grid3x3, Check } from 'lucide-react';
import { Avatar, Seg, Empty, IconBadge } from '../components/ui.jsx';
import { DiaryCard } from '../components/Diary.jsx';
import { Sticker } from '../lib/stickers.jsx';
import { buildEvents, markedDays } from '../lib/events.js';
import { daysInMonth, fmtDate, fmtLong, pad, todayKey, togetherDays, weekday, WEEK, ymdSince } from '../lib/utils.js';

export default function Home({ s, focus, onWrite, onEdit, onPhoto, toast, go, isDesktop }) {
  const today = todayKey();
  const [mode, setMode] = useState('month');
  const [ym, setYm] = useState(() => ({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) }));
  const [sel, setSel] = useState(today);
  useEffect(() => {
    if (!focus) return;
    setMode('month'); setSel(focus.date);
    setYm({ y: Number(focus.date.slice(0, 4)), m: Number(focus.date.slice(5, 7)) });
  }, [focus]);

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

  if (!isDesktop) {
    return (
      <div className="home">
        <TogetherHero s={s} events={events} onEvents={() => go('events')} />
        {calendar}
        {dayPanel}
        <TodayHabits s={s} go={go} />
        <Upcoming events={events.slice(0, 4)} onMore={() => go('events')} />
      </div>
    );
  }
  return (
    <div className="home">
      <div className="home-grid">
        <div className="home-left">
          <TogetherHero s={s} events={events} onEvents={() => go('events')} />
                    <TodayHabits s={s} go={go} />
          <Upcoming events={events.slice(0, 4)} onMore={() => go('events')} />
        </div>
        <div className="home-right">
          {calendar}
          {dayPanel}
        </div>
      </div>
    </div>
  );
}

// ---------- 在一起幾天 ----------
function TogetherHero({ s, events, onEvents }) {
  const c = s.couple;
  const me = s.profileOf(s.me);
  const partner = s.partnerId ? s.profileOf(s.partnerId) : null;
  const n = togetherDays(c.startDate);
  const { y, m, d } = ymdSince(c.startDate);
  const next = events.find((e) => e.kind === 'milestone');
  const soon = events.find((e) => e.daysLeft <= 7 && e.kind !== 'milestone');
  return (
    <section className="hero card">
      <div className="hero-couple">
        <div className="hero-person"><Avatar p={me} size={58} ring /><small>{me.name}</small></div>
        <div className="hero-heart"><Heart size={26} fill="currentColor" strokeWidth={2.4} /></div>
        <div className="hero-person">{partner ? <Avatar p={partner} size={58} ring /> : <span className="avatar ghost" style={{ width: 58, height: 58 }}>?</span>}<small>{partner ? partner.name : '等待另一半'}</small></div>
      </div>
      <p className="hero-label">我們已經在一起</p>
      <div className="hero-days"><span className="num">{n.toLocaleString()}</span><b>天</b></div>
      <p className="hero-sub">{y ? `${y} 年 ` : ''}{m ? `${m} 個月 ` : ''}{d} 天 · 從 {fmtDate(c.startDate)} 開始</p>
      <div className="hero-chips">
        {next && <button className="hero-chip" onClick={onEvents}><Sparkles size={14} /> {next.title}{next.daysLeft ? ` · 還有 ${next.daysLeft} 天` : ' · 就是今天！'}</button>}
        {soon && <button className="hero-chip hot" onClick={onEvents}><Sticker name={soon.sticker} size={18} /> {soon.title}{soon.daysLeft ? ` · ${soon.daysLeft} 天後` : ' · 今天！'}</button>}
      </div>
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

// ---------- 今日打卡（快速勾選）----------
function TodayHabits({ s, go }) {
  const t = todayKey();
  const habits = [...s.habits].filter((h) => !h.archived).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const row = s.checksMap[t] || {};
  if (!habits.length) return null;
  const doneN = habits.filter((h) => (h.mode === 'together' ? (row[h.id] || []).length : (row[h.id] || []).includes(s.me))).length;
  return (
    <section className="card today-habits">
      <div className="card-title-row">
        <h3 className="card-title">今日打卡 <small className="muted">{doneN}/{habits.length}</small></h3>
        <button className="link-btn" onClick={() => go('habits')}>看報表</button>
      </div>
      <div className="habit-chips">
        {habits.map((h) => {
          const arr = row[h.id] || [];
          const mine = h.mode === 'together' ? arr.length > 0 : arr.includes(s.me);
          const partner = h.mode === 'each' && s.partnerId && arr.includes(s.partnerId);
          return (
            <button key={h.id} className={`habit-chip ${mine ? 'done' : ''}`} style={{ '--hc': h.color }} onClick={() => s.toggleCheck(t, h)}>
              <IconBadge icon={h.icon} color={h.color} size="xs" />
              {h.name}
              {mine && <Check size={15} strokeWidth={3.4} />}
              {partner && <span className="partner-dot" title="TA 也完成了"><Heart size={10} fill="currentColor" strokeWidth={0} /></span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Upcoming({ events, onMore }) {
  if (!events.length) return null;
  return (
    <section className="card upcoming">
      <div className="card-title-row">
        <h3 className="card-title">即將到來</h3>
        <button className="link-btn" onClick={onMore}>全部紀念日</button>
      </div>
      {events.map((e) => (
        <div key={e.id} className="event-row compact">
          <Sticker name={e.sticker} size={34} />
          <div className="grow"><b>{e.title}</b><small className="muted">{fmtDate(e.date)} {weekday(e.date)}</small></div>
          <span className={`countdown ${e.daysLeft === 0 ? 'today' : e.daysLeft <= 7 ? 'soon' : ''}`}>{e.daysLeft === 0 ? '今天' : <><span className="num">{e.daysLeft}</span> 天</>}</span>
        </div>
      ))}
    </section>
  );
}
