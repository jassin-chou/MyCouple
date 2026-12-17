import { useState } from 'react';
import { Heart, KeyRound, Sparkles, LogOut, ShieldCheck } from 'lucide-react';
import { Sticker } from '../lib/stickers.jsx';
import { todayKey } from '../lib/utils.js';

export function Splash({ text = '載入中…' }) {
  return <div className="splash"><img className="splash-heart" src="./icon.svg" alt="" /><p>{text}</p></div>;
}

const GoogleG = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
);

export function Login({ s, joinCode, toastMsg, toast }) {
  return (
    <div className="login">
      <div className="login-badge">{joinCode ? '你收到一份邀請 💌' : '情侶專屬的小日記'}</div>
      <h1 className="comic-title">MyCouple<br /><span>我們的小日子</span></h1>
      <div className="login-stickers">
        {['boba-milk', 'two-hearts', 'cat', 'strawberry', 'boba-matcha'].map((k, i) => <span key={k} style={{ animationDelay: `${i * 0.15}s` }}><Sticker name={k} size={54} /></span>)}
      </div>
      <ul className="login-features">
        <li><Sticker name="book" size={22} /> 每天的日記與照片，用可愛貼圖標在月曆上</li>
        <li><Sticker name="workout" size={22} /> 一起打卡、紀念日倒數、願望清單、記事本</li>
        <li><Sticker name="letter" size={22} /> 邀請碼綁定，只有你們兩個人看得到</li>
      </ul>
      <button className="big-btn google" onClick={() => s.signIn().catch((e) => toast(e.message))}><GoogleG /> 使用 Google 登入</button>
      {joinCode && <p className="muted">登入後就會帶入邀請碼 <b className="num">{joinCode}</b></p>}
      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
}

export function Onboarding({ s, joinCode, toast, toastMsg }) {
  const [tab, setTab] = useState(joinCode ? 'join' : 'create');
  const [nick, setNick] = useState(s.user.name?.split(' ')[0] || '');
  const [start, setStart] = useState(todayKey());
  const [title, setTitle] = useState('我們的小日子');
  const [code, setCode] = useState(joinCode);
  const [busy, setBusy] = useState(false);

  const create = async () => {
    setBusy(true);
    try { await s.createCouple({ startDate: start, nickname: nick.trim(), title: title.trim() }); }
    catch { setBusy(false); }
  };
  const join = async () => {
    setBusy(true);
    try { await s.joinCouple(code, nick.trim()); toast('綁定成功！💕'); }
    catch { setBusy(false); }
  };

  return (
    <div className="login onboarding">
      <Sticker name="two-hearts" size={72} />
      <h1 className="comic-title small">嗨，{s.user.name || '你好'}！</h1>
      <p className="muted">先建立你們的情侶空間，或輸入另一半給你的邀請碼</p>
      <div className="seg wide">
        <button className={tab === 'create' ? 'on' : ''} onClick={() => setTab('create')}><Sparkles size={16} /> 建立新空間</button>
        <button className={tab === 'join' ? 'on' : ''} onClick={() => setTab('join')}><KeyRound size={16} /> 我有邀請碼</button>
      </div>
      <div className="card onboard-card form">
        <label>你的暱稱<input value={nick} maxLength={12} placeholder="另一半看到的名字" onChange={(e) => setNick(e.target.value)} /></label>
        {tab === 'create' ? (
          <>
            <label>我們在一起的日子<input type="date" value={start} max={todayKey()} onChange={(e) => setStart(e.target.value)} /></label>
            <label>空間名稱<input value={title} maxLength={20} onChange={(e) => setTitle(e.target.value)} /></label>
            <button className="big-btn" disabled={busy} onClick={create}><Heart size={18} fill="currentColor" /> 建立，然後邀請另一半</button>
          </>
        ) : (
          <>
            <label>邀請碼<input className="code-input num" value={code} maxLength={12} placeholder="8 位英數" onChange={(e) => setCode(e.target.value.toUpperCase())} /></label>
            <button className="big-btn" disabled={busy || code.length < 6} onClick={join}><KeyRound size={18} /> 綁定情侶空間</button>
          </>
        )}
      </div>
      <p className="muted small-note"><ShieldCheck size={14} /> 一個空間最多兩個人，綁定後其他人無法加入或查看</p>
      {s.mode === 'cloud' && <button className="link" onClick={() => s.signOut()}><LogOut size={14} /> 換一個帳號</button>}
      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
}
