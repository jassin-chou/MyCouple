import { useEffect, useMemo, useState } from 'react';
import { House, BookHeart, CalendarCheck, CalendarHeart, NotebookPen, Flag, Settings as SettingsIcon, PenLine, LayoutGrid, ChevronRight, Maximize, Minimize } from 'lucide-react';
import { useCouple } from './lib/useCouple.js';
import { useMedia } from './lib/useMedia.js';
import { applyFont, applyTheme, todayKey } from './lib/utils.js';
import { buildEvents } from './lib/events.js';
import { Sticker } from './lib/stickers.jsx';
import { Avatar } from './components/ui.jsx';
import { DiaryEditor, PhotoViewer } from './components/Diary.jsx';
import Home from './views/Home.jsx';
import DiaryPage from './views/DiaryPage.jsx';
import Habits from './views/Habits.jsx';
import Events from './views/Events.jsx';
import Notebooks from './views/Notebooks.jsx';
import Wishes from './views/Wishes.jsx';
import Settings from './views/Settings.jsx';
import { Login, Onboarding, Splash } from './views/Welcome.jsx';

const NAV = [
  ['home', House, '首頁'],
  ['diary', BookHeart, '日記'],
  ['habits', CalendarCheck, '一起打卡'],
  ['events', CalendarHeart, '紀念日'],
  ['wishes', Flag, '願望清單'],
  ['notes', NotebookPen, '記事本'],
  ['settings', SettingsIcon, '設定'],
];

export default function App() {
  const s = useCouple();
  const isDesktop = useMedia();
  const [view, setView] = useState('home');
  const [section, setSection] = useState(null);
  const [editor, setEditor] = useState(null);
  const [viewer, setViewer] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [joinCode] = useState(() => new URLSearchParams(location.search).get('join') || '');
  const [focus, setFocus] = useState(null);
  const [fsOn, setFsOn] = useState(Boolean(document.fullscreenElement));

  const toast = (m) => { setToastMsg(m); clearTimeout(toast.t); toast.t = setTimeout(() => setToastMsg(''), 2400); };

  // 主題與字體跟著情侶空間（先用本機快取，避免閃一下）
  const theme = s.couple?.theme || localStorage.getItem('mc-theme') || 'strawberry';
  const font = s.couple?.fontFamily || localStorage.getItem('mc-font') || 'huninn';
  const size = s.couple?.fontSize || localStorage.getItem('mc-size') || 'm';
  useEffect(() => { applyTheme(theme); localStorage.setItem('mc-theme', theme); }, [theme]);
  useEffect(() => { applyFont(font, size); localStorage.setItem('mc-font', font); localStorage.setItem('mc-size', size); }, [font, size]);

  useEffect(() => { if (s.error) { toast('出錯了：' + s.error); s.setError(''); } }, [s.error]); // eslint-disable-line
  useEffect(() => {
    const h = () => setFsOn(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  // 綁定成功後把網址上的 ?join= 拿掉
  useEffect(() => {
    if (s.couple && location.search.includes('join=')) history.replaceState(null, '', location.pathname);
  }, [s.couple]);

  // 紀念日提醒（網頁開著時；每個日子每天最多提醒一次）
  const events = useMemo(() => (s.couple ? buildEvents({ couple: s.couple, anniversaries: s.anniversaries, horizon: 30 }) : []), [s.couple, s.anniversaries]);
  useEffect(() => {
    const check = () => {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      const days = JSON.parse(localStorage.getItem('mc-remind-days') || '[0,1,7]');
      events.filter((e) => days.includes(e.daysLeft)).forEach((e) => {
        const key = `mc-notified-${e.id}-${todayKey()}`;
        if (localStorage.getItem(key)) return;
        localStorage.setItem(key, '1');
        new Notification(e.daysLeft ? `${e.title} 還有 ${e.daysLeft} 天` : `今天是 ${e.title} 💕`, { body: e.daysLeft ? '記得準備一下喔～' : '祝你們有美好的一天！', icon: './icon.svg' });
      });
    };
    check();
    const id = setInterval(check, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, [events]);

  // ---------- 畫面 ----------
  if (s.user === undefined) return <Splash />;
  if (s.user === null) return <Login s={s} joinCode={joinCode} toastMsg={toastMsg} toast={toast} />;
  if (s.couple === undefined) return <Splash text="打開我們的小日子…" />;
  if (!s.couple) return <Onboarding s={s} joinCode={joinCode} toast={toast} toastMsg={toastMsg} />;

  const go = (v, sec = null) => { setView(v); setSection(sec); window.scrollTo(0, 0); };
  const write = (date) => setEditor({ date: date || todayKey() });
  const openPhoto = (photos, index, diary) => setViewer({ photos, index, diary });
  const me = s.profileOf(s.me);
  const partner = s.partnerId ? s.profileOf(s.partnerId) : null;
  const toggleFs = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()).catch?.(() => {});

  const page = {
    home: <Home s={s} focus={focus} onWrite={write} onEdit={setEditor} onPhoto={openPhoto} toast={toast} go={go} isDesktop={isDesktop} />,
    diary: <DiaryPage s={s} onWrite={write} onEdit={setEditor} onPhoto={openPhoto} toast={toast} />,
    habits: <Habits s={s} toast={toast} />,
    events: <Events s={s} toast={toast} />,
    wishes: <Wishes s={s} toast={toast} onDiary={(w) => setEditor({ date: w.doneDate || todayKey(), sticker: 'sparkles', title: `願望達成：${w.title}`, content: '' })} />,
    notes: <Notebooks s={s} toast={toast} isDesktop={isDesktop} />,
    settings: <Settings s={s} toast={toast} isDesktop={isDesktop} section={section} setSection={setSection} />,
    more: <More s={s} go={go} />,
  }[view];

  return (
    <div className={`app ${isDesktop ? 'desktop' : 'mobile'}`}>
      <aside className="side-nav">
        <div className="brand">
          <img src="./icon.svg" alt="" />
          <div><b>{s.couple.title || 'MyCouple'}</b><small>MyCouple</small></div>
        </div>
        <div className="side-couple">
          <Avatar p={me} size={36} /><Sticker name="heart" size={22} />{partner ? <Avatar p={partner} size={36} /> : <span className="avatar ghost" style={{ width: 36, height: 36 }}>?</span>}
        </div>
        <button className="side-add" onClick={() => write()}><PenLine size={18} strokeWidth={2.8} /> 寫日記</button>
        <nav>
          {NAV.map(([k, I, l]) => (
            <button key={k} className={`side-item ${view === k ? 'on' : ''}`} onClick={() => go(k)}><I size={20} strokeWidth={2.3} />{l}</button>
          ))}
        </nav>
        <button className="side-item side-fs" onClick={toggleFs}>{fsOn ? <Minimize size={20} /> : <Maximize size={20} />}{fsOn ? '離開全螢幕' : '全螢幕'}</button>
        <button className="side-user" onClick={() => go('settings', 'profile')}>
          <Avatar p={me} size={34} />
          <span className="grow"><b>{me.name}</b><small>{s.user.email || '本機試用'}</small></span>
          <span className="chev"><ChevronRight size={18} /></span>
        </button>
      </aside>

      <main className="main">
        {s.mode === 'local' && <div className="local-banner">本機試用模式 · 資料只存在這個瀏覽器（設定 → 資料 可載入示範資料）</div>}
        {!isDesktop && (
          <header className="topbar">
            <img src="./icon.svg" alt="" className="topbar-logo" />
            <b className="grow">{s.couple.title || 'MyCouple'}</b>
            <button className="icon-btn plain" onClick={() => go('settings')} aria-label="設定"><SettingsIcon size={22} /></button>
          </header>
        )}
        {page}
      </main>

      <nav className="bottom-nav">
        <NavBtn on={view === 'home'} onClick={() => go('home')} icon={House} label="首頁" />
        <NavBtn on={view === 'diary'} onClick={() => go('diary')} icon={BookHeart} label="日記" />
        <button className="fab" onClick={() => write()} aria-label="寫日記"><PenLine size={28} strokeWidth={2.8} /></button>
        <NavBtn on={view === 'habits'} onClick={() => go('habits')} icon={CalendarCheck} label="打卡" />
        <NavBtn on={['more', 'events', 'wishes', 'notes', 'settings'].includes(view)} onClick={() => go('more')} icon={LayoutGrid} label="更多" />
      </nav>

      {editor && <DiaryEditor s={s} initial={editor} onClose={() => setEditor(null)} toast={toast} />}
      {viewer && <PhotoViewer s={s} {...viewer} onClose={() => setViewer(null)} onOpenDiary={(d) => { setViewer(null); setFocus({ date: d.date, t: Date.now() }); go('home'); }} />}
      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
}

const NavBtn = ({ on, onClick, icon: I, label }) => (
  <button className={`nav-btn ${on ? 'on' : ''}`} onClick={onClick}><I size={23} strokeWidth={on ? 2.8 : 2.3} /><small>{label}</small></button>
);

// 手機版「更多」
function More({ s, go }) {
  const tiles = [
    ['events', CalendarHeart, '紀念日', 'cake', '交往天數、節日提醒'],
    ['wishes', Flag, '願望清單', 'suitcase', '說好要一起完成的事'],
    ['notes', NotebookPen, '記事本', 'book', '各自的小本子'],
    ['settings', SettingsIcon, '設定', 'sparkles', '主題、字體、邀請'],
  ];
  return (
    <div className="page">
      <h1 className="page-title">更多</h1>
      <div className="more-grid">
        {tiles.map(([k, , l, st, sub]) => (
          <button key={k} className="more-tile" onClick={() => go(k)}>
            <Sticker name={st} size={48} />
            <b>{l}</b>
            <small>{sub}</small>
          </button>
        ))}
      </div>
      <p className="foot-hint">{s.couple.title} · 在一起的每一天都值得記下來</p>
    </div>
  );
}
