import { useEffect, useState } from 'react';
import { UserRound, HeartHandshake, Palette, Type, Database, LogOut, ChevronRight, ChevronLeft, Copy, RefreshCw, Link2, Check, Download, Sparkles, Trash2, Camera } from 'lucide-react';
import { Avatar, Toggle } from '../components/ui.jsx';
import { Sticker, AVATAR_STICKERS } from '../lib/stickers.jsx';
import { THEMES, THEME_GROUPS, FONT_FAMILIES, FONT_SIZES, compressAvatar, copyText, download, fmtDate } from '../lib/utils.js';

const SECTIONS = [
  ['profile', UserRound, '我的資料'],
  ['couple', HeartHandshake, '情侶空間與邀請'],
  ['theme', Palette, '主題配色'],
  ['font', Type, '字體'],
  ['data', Database, '資料'],
];

export default function Settings({ s, toast, isDesktop, section, setSection }) {
  const cur = section || (isDesktop ? 'profile' : null);
  const panel = {
    profile: <Profile s={s} toast={toast} />,
    couple: <CoupleSpace s={s} toast={toast} />,
    theme: <ThemePanel s={s} />,
    font: <FontPanel s={s} />,
    data: <DataPanel s={s} toast={toast} />,
  }[cur];
  const title = SECTIONS.find(([k]) => k === cur)?.[2];

  const menu = (
    <div className="settings-menu">
      <div className="card menu-list">
        {SECTIONS.map(([k, I, l]) => (
          <button key={k} className={`menu-item ${cur === k ? 'on' : ''}`} onClick={() => setSection(k)}>
            <span className="menu-ic"><I size={18} strokeWidth={2.4} /></span><span>{l}</span><span className="chev"><ChevronRight size={18} /></span>
          </button>
        ))}
        <button className="menu-item" onClick={() => confirm('確定要登出？') && s.signOut()}>
          <span className="menu-ic"><LogOut size={18} strokeWidth={2.4} /></span><span>登出</span>
        </button>
      </div>
      <p className="foot-hint">{s.mode === 'cloud' ? `已登入：${s.user.email}` : '本機試用模式'} · MyCouple v1.0</p>
    </div>
  );

  if (!isDesktop) {
    return (
      <div className="page">
        {cur ? (
          <>
            <div className="page-head"><button className="icon-btn" onClick={() => setSection(null)} aria-label="返回"><ChevronLeft size={20} strokeWidth={2.8} /></button><h1 className="page-title">{title}</h1></div>
            <div className="settings-panel">{panel}</div>
          </>
        ) : (<><h1 className="page-title">設定</h1>{menu}</>)}
      </div>
    );
  }
  return (
    <div className="page">
      <h1 className="page-title">設定</h1>
      <div className="settings-page">
        {menu}
        <div className="settings-panel"><h2 className="section-title">{title}</h2>{panel}</div>
      </div>
    </div>
  );
}

function Profile({ s, toast }) {
  const p = s.couple.profiles?.[s.me] || {};
  const [nick, setNick] = useState(p.nickname || '');
  const [bd, setBd] = useState(p.birthday || '');
  useEffect(() => { setNick(p.nickname || ''); setBd(p.birthday || ''); }, [p.nickname, p.birthday]);
  const me = s.profileOf(s.me);
  const save = async () => { await s.updateProfile({ nickname: nick.trim() || '我', birthday: bd }); toast('已儲存'); };
  return (
    <>
      <div className="card profile-card">
        <Avatar p={s.profileOf(s.me)} size={84} ring />
        <div className="form grow">
          <label>暱稱<input value={nick} maxLength={12} placeholder="另一半看到的名字" onChange={(e) => setNick(e.target.value)} /></label>
          <label>生日 <small className="muted">（會出現在紀念日）</small><input type="date" value={bd} onChange={(e) => setBd(e.target.value)} /></label>
          <button className="big-btn" onClick={save}>儲存</button>
        </div>
      </div>
      <div className="card">
        <h3 className="card-title">頭像</h3>
        <div className="avatar-grid">
          <label className={`avatar-upload ${me.mode === 'upload' ? 'on' : ''}`}>
            {p.avatarImg ? <img src={p.avatarImg} alt="" /> : <span className="upload-ic"><Camera size={22} /></span>}
            <small>{p.avatarImg ? '換一張' : '上傳照片'}</small>
            <input type="file" accept="image/*" onChange={async (e) => {
              const f = e.target.files[0]; e.target.value = '';
              if (!f) return;
              try { await s.updateProfile({ avatarImg: await compressAvatar(f), avatarMode: 'upload' }); toast('頭貼已更新'); } catch (err) { toast(err.message); }
            }} />
          </label>
          {p.avatarImg && me.mode !== 'upload' && <button onClick={() => s.updateProfile({ avatarMode: 'upload' })}><img src={p.avatarImg} alt="" /><small>我的照片</small></button>}
          {p.photo && <button className={me.mode === 'google' ? 'on' : ''} onClick={() => s.updateProfile({ avatarMode: 'google' })}><img src={p.photo} alt="" referrerPolicy="no-referrer" /><small>Google</small></button>}
          {AVATAR_STICKERS.map((k) => (
            <button key={k} className={me.mode === 'sticker' && (p.avatar || 'bunny') === k ? 'on' : ''} onClick={() => s.updateProfile({ avatar: k, avatarMode: 'sticker' })}><Sticker name={k} size={46} /></button>
          ))}
        </div>
      </div>
    </>
  );
}

function CoupleSpace({ s, toast }) {
  const c = s.couple;
  const [title, setTitle] = useState(c.title || '');
  const [start, setStart] = useState(c.startDate || '');
  const [busy, setBusy] = useState(false);
  const partner = s.partnerId ? s.profileOf(s.partnerId) : null;
  const inv = c.invite && c.invite.expiresAt > Date.now() ? c.invite : null;
  const link = inv ? `${location.origin}${location.pathname}?join=${inv.code}` : '';

  const gen = async () => {
    setBusy(true);
    try { await s.createInvite(); toast('邀請碼已產生'); } catch { /* 錯誤已顯示 */ }
    setBusy(false);
  };
  const share = async () => {
    const text = `來 MyCouple 跟我綁定情侶空間吧 💕\n邀請碼：${inv.code}\n${link}`;
    if (navigator.share) { try { await navigator.share({ title: 'MyCouple 邀請', text }); return; } catch { /* 取消 */ } }
    await copyText(text); toast('已複製邀請訊息');
  };

  return (
    <>
      <div className="card form">
        <label>空間名稱<input value={title} maxLength={20} onChange={(e) => setTitle(e.target.value)} /></label>
        <label>在一起的日子<input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <button className="big-btn" onClick={async () => { await s.updateCouple({ title: title.trim() || '我們的小日子', startDate: start || c.startDate }); toast('已儲存'); }}>儲存</button>
      </div>

      <div className="card">
        <h3 className="card-title">成員</h3>
        <div className="members">
          {c.members.map((u) => { const p = s.profileOf(u); return <div key={u} className="member"><Avatar p={p} size={44} /><b>{p.name}{u === s.me ? '（我）' : ''}</b></div>; })}
          {!partner && <div className="member"><span className="avatar ghost" style={{ width: 44, height: 44 }}>?</span><b className="muted">等待加入</b></div>}
        </div>
      </div>

      {!partner ? (
        <div className="card invite-card">
          <h3 className="card-title">邀請另一半</h3>
          <p className="muted">把邀請碼或連結傳給 TA，對方用 Google 登入後輸入邀請碼就會綁定。綁定後空間只屬於你們兩個人，其他人就算知道網址也看不到任何內容。</p>
          {inv ? (
            <>
              <div className="invite-code num">{inv.code}</div>
              <small className="muted center block">{fmtDate(new Date(inv.expiresAt).toISOString().slice(0, 10))} 前有效 · 只能使用一次</small>
              <div className="btn-row">
                <button className="big-btn" onClick={share}><Link2 size={17} /> 傳送邀請</button>
                <button className="big-btn alt" onClick={async () => { await copyText(inv.code); toast('已複製邀請碼'); }}><Copy size={17} /> 複製代碼</button>
              </div>
              <button className="link-btn" onClick={gen} disabled={busy}><RefreshCw size={13} /> 重新產生（舊的會失效）</button>
            </>
          ) : <button className="big-btn" onClick={gen} disabled={busy}><Sparkles size={17} /> 產生邀請碼</button>}
          {s.mode === 'local' && <p className="muted">※ 本機試用模式無法邀請，請先設定 Firebase（見 README）。</p>}
        </div>
      ) : (
        <div className="card bound-card"><Check size={20} strokeWidth={3} /> 你和 {partner.name} 已經綁定，這個空間只有你們兩人看得到。</div>
      )}
    </>
  );
}

function ThemePanel({ s }) {
  const cur = s.couple.theme || 'strawberry';
  return (
    <>
      <p className="muted">主題會套用到整個情侶空間，兩個人看到的顏色一樣。</p>
      {THEME_GROUPS.map(([g, keys]) => (
        <section key={g} className="theme-section">
          <h3>{g} <small className="muted">{g === '繽紛' ? '網點背景、亮眼配色' : '純色背景、只有兩個主色，比較樸素'}</small></h3>
          <div className="theme-grid">
            {keys.map((k) => {
              const t = THEMES[k];
              const dots = t.plain ? {} : { backgroundImage: `radial-gradient(${t.bg2} 22%, transparent 24%)`, backgroundSize: '10px 10px' };
              const colors = t.plain ? [t.pri, t.priInk, t.sec] : [t.pri, t.sec, t.accent];
              return (
                <button key={k} className={`theme-card ${cur === k ? 'on' : ''}`} style={{ background: t.paper, color: t.ink }} onClick={() => s.updateCouple({ theme: k })}>
                  <div className="theme-preview" style={{ background: t.bg, ...dots }}>
                    {colors.map((c, i) => <i key={i} style={{ background: c }} />)}
                  </div>
                  <b>{cur === k && <Check size={16} strokeWidth={3} />} {t.name}</b>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}

function FontPanel({ s }) {
  const fam = s.couple.fontFamily || 'huninn', size = s.couple.fontSize || 'm';
  return (
    <>
      <p className="muted">字體也是兩人共用的設定。</p>
      <div className="card">
        <h3 className="card-title">字體大小</h3>
        <div className="font-sizes">
          {Object.entries(FONT_SIZES).map(([k, [n, px]]) => (
            <button key={k} className={`font-size-btn ${size === k ? 'on' : ''}`} onClick={() => s.updateCouple({ fontSize: k })}><span style={{ fontSize: px + 4 }}>字</span><small>{n}</small></button>
          ))}
        </div>
        <h3 className="card-title">字型</h3>
        <div className="font-families">
          {Object.entries(FONT_FAMILIES).map(([k, f]) => (
            <button key={k} className={`font-family-btn ${fam === k ? 'on' : ''}`} onClick={() => s.updateCouple({ fontFamily: k })} style={{ fontFamily: `${f.css}, sans-serif` }}>
              <b>{f.name}</b><span>今天也很喜歡你 ♡</span>{fam === k && <Check className="font-check" size={18} strokeWidth={3} />}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function DataPanel({ s, toast }) {
  const exportJson = () => {
    const strip = (d) => ({ ...d, photos: (d.photos || []).map((p) => ({ id: p.id })) });
    const data = {
      exportedAt: new Date().toISOString(), couple: { title: s.couple.title, startDate: s.couple.startDate, profiles: s.couple.profiles },
      diaries: s.diaries.map(strip), habits: s.habits, checks: s.checks, anniversaries: s.anniversaries, wishes: s.wishes, notebooks: s.notebooks, notes: s.notes,
    };
    download(`MyCouple-備份-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), 'application/json');
    toast('已下載備份（照片不含在內）');
  };
  return (
    <>
      <div className="card">
        <h3 className="card-title">匯出備份</h3>
        <p className="muted">下載日記文字、打卡、紀念日、願望、記事本（JSON 格式）。照片仍保存在雲端。</p>
        <button className="big-btn alt" onClick={exportJson}><Download size={17} /> 下載備份</button>
      </div>
      <div className="card">
        <h3 className="card-title">安全性</h3>
        <ul className="plain-list">
          <li><Check size={14} strokeWidth={3} /> 必須用 Google 帳號登入才能看到任何內容</li>
          <li><Check size={14} strokeWidth={3} /> 資料庫規則限制：只有綁定的兩人能讀寫這個空間</li>
          <li><Check size={14} strokeWidth={3} /> 邀請碼 7 天內有效、用過即失效，空間滿 2 人後無法再加入</li>
        </ul>
      </div>
      {s.mode === 'local' && (
        <div className="card">
          <h3 className="card-title">本機試用</h3>
          <p className="muted">資料只存在這個瀏覽器。可以載入示範資料看看完整的樣子。</p>
          <div className="btn-row">
            <button className="big-btn" onClick={async () => { await s.seedDemo(); toast('已載入示範資料'); }}><Sparkles size={17} /> 載入示範資料</button>
            <button className="big-btn danger" onClick={async () => { if (confirm('清除這個瀏覽器的所有資料？')) { await s.resetLocal(); location.reload(); } }}><Trash2 size={17} /> 清除全部</button>
          </div>
        </div>
      )}
      <div className="card fs-card">
        <div className="grow"><b>情侶節日顯示在日曆上</b><br /><small className="muted">情人節、520、七夕等</small></div>
        <Toggle on={s.couple.holidays !== false} onChange={(v) => s.updateCouple({ holidays: v })} label="情侶節日" />
      </div>
    </>
  );
}
