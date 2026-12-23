import { useEffect, useRef, useState } from 'react';
import { ImagePlus, X, Heart, MessageCircle, Pencil, Trash2, Send, ChevronLeft, ChevronRight, Loader2, BookOpen } from 'lucide-react';
import { Sheet, Avatar, StickerPicker } from './ui.jsx';
import { Sticker, stickerName } from '../lib/stickers.jsx';
import { compressImage, fmtLong, relTime, todayKey, weekday } from '../lib/utils.js';

const MAX_PHOTOS = 9;

// ---------- 寫／編輯日記 ----------
export function DiaryEditor({ s, initial, onClose, toast }) {
  const [d, setD] = useState(() => ({ date: todayKey(), sticker: 'mood-happy', title: '', content: '', photos: [], ...initial }));
  const [added, setAdded] = useState([]); // 新選的照片（已壓縮）
  const [removed, setRemoved] = useState([]);
  const [busy, setBusy] = useState(false);
  const [processing, setProcessing] = useState(0);
  const set = (patch) => setD((x) => ({ ...x, ...patch }));
  const kept = (d.photos || []).filter((p) => !removed.includes(p.id));
  const total = kept.length + added.length;

  const pick = async (files) => {
    const list = [...files].slice(0, MAX_PHOTOS - total);
    if (files.length > list.length) toast(`一篇最多 ${MAX_PHOTOS} 張照片`);
    setProcessing(list.length);
    for (const f of list) {
      try {
        const c = await compressImage(f);
        setAdded((a) => [...a, { ...c, key: Math.random() }]);
      } catch (e) { toast(e.message); }
      setProcessing((n) => n - 1);
    }
  };

  const save = async () => {
    if (!d.content.trim() && !d.title.trim() && total === 0) { toast('寫點什麼或放張照片吧～'); return; }
    setBusy(true);
    try {
      await s.saveDiary({ ...d, title: d.title.trim(), content: d.content.trim() }, added, removed);
      toast(d.id ? '日記已更新' : '日記寫好了！');
      onClose();
    } catch { setBusy(false); }
  };

  return (
    <Sheet title={d.id ? '編輯日記' : '寫日記'} onClose={onClose} className="diary-editor" wide>
      <div className="editor-top">
        <div className="editor-sticker"><Sticker name={d.sticker} size={64} /><small>{stickerName(d.sticker)}</small></div>
        <div className="grow form">
          <label>日期<input type="date" value={d.date} max="2100-12-31" onChange={(e) => e.target.value && set({ date: e.target.value })} /></label>
          <input className="title-input" placeholder="標題（可不填）" value={d.title} maxLength={60} onChange={(e) => set({ title: e.target.value })} />
        </div>
      </div>
      <div className="label">今天的心情貼圖 <span className="muted">· 會顯示在月曆上</span></div>
      <StickerPicker value={d.sticker} onChange={(v) => set({ sticker: v })} compact />
      <div className="label">日記內容</div>
      <textarea className="diary-text" rows={6} placeholder="今天一起做了什麼？有什麼想記住的小事？" value={d.content} onChange={(e) => set({ content: e.target.value })} />
      <div className="label">照片 <span className="muted">{total}/{MAX_PHOTOS}</span></div>
      <div className="photo-edit-grid">
        {kept.map((p) => (
          <div key={p.id} className="photo-edit"><img src={p.thumb} alt="" /><button onClick={() => setRemoved((r) => [...r, p.id])} aria-label="移除"><X size={14} strokeWidth={3} /></button></div>
        ))}
        {added.map((p) => (
          <div key={p.key} className="photo-edit"><img src={p.thumb} alt="" /><button onClick={() => setAdded((a) => a.filter((x) => x !== p))} aria-label="移除"><X size={14} strokeWidth={3} /></button></div>
        ))}
        {Array.from({ length: processing }, (_, i) => <div key={'p' + i} className="photo-edit loading"><Loader2 className="spin" size={22} /></div>)}
        {total + processing < MAX_PHOTOS && (
          <label className="photo-add">
            <ImagePlus size={26} strokeWidth={2.2} /><small>加照片</small>
            <input type="file" accept="image/*" multiple onChange={(e) => { pick(e.target.files); e.target.value = ''; }} />
          </label>
        )}
      </div>
      <button className="big-btn" disabled={busy || processing > 0} onClick={save}>{busy ? <><Loader2 className="spin" size={18} /> 儲存中…</> : '儲存日記'}</button>
    </Sheet>
  );
}

// ---------- 照片網格 ----------
export function PhotoGrid({ photos, onOpen }) {
  if (!photos?.length) return null;
  const n = photos.length;
  return (
    <div className={`photo-grid n${Math.min(n, 4)} ${n > 4 ? 'many' : ''}`}>
      {photos.map((p, i) => (
        <button key={p.id} onClick={() => onOpen(i)} style={n === 1 ? { aspectRatio: `${p.w} / ${p.h}` } : undefined}><img src={p.thumb} alt="" loading="lazy" /></button>
      ))}
    </div>
  );
}

// ---------- 日記卡片 ----------
export function DiaryCard({ s, d, onEdit, onPhoto, toast, showDate = true }) {
  const [openC, setOpenC] = useState(false);
  const [text, setText] = useState('');
  const author = s.profileOf(d.author);
  const mine = d.author === s.me;
  const likes = Object.keys(d.reactions || {});
  const liked = Boolean(d.reactions?.[s.me]);
  const comments = d.comments || [];

  const send = async () => {
    if (!text.trim()) return;
    await s.addComment(d, text.trim());
    setText('');
  };
  const del = async () => {
    if (!confirm('刪除這篇日記？照片也會一起刪除')) return;
    await s.deleteDiary(d);
    toast('已刪除');
  };

  return (
    <article className="diary-card" id={`diary-${d.id}`}>
      <header>
        <div className="diary-head-text">
          {showDate && <b className="diary-date">{fmtLong(d.date)} <small>{weekday(d.date)}</small></b>}
          <span className="diary-by"><Avatar p={author} size={20} /> {author.name}{mine ? '（我）' : ''}</span>
        </div>
        <Sticker name={d.sticker} size={46} />
        <span className="grow" />
        {mine && (
          <div className="card-actions">
            <button className="mini" onClick={() => onEdit(d)} aria-label="編輯"><Pencil size={15} /></button>
            <button className="mini danger" onClick={del} aria-label="刪除"><Trash2 size={15} /></button>
          </div>
        )}
      </header>
      {d.title && <h4 className="diary-title">{d.title}</h4>}
      {d.content && <p className="diary-content">{d.content}</p>}
      <PhotoGrid photos={d.photos} onOpen={(i) => onPhoto(d.photos, i, d)} />
      <footer>
        <button className={`react-btn ${liked ? 'on' : ''}`} onClick={() => s.toggleReaction(d)}>
          <Heart size={17} strokeWidth={2.6} fill={liked ? 'currentColor' : 'none'} />
          {likes.length ? likes.map((u) => s.profileOf(u).name).join('、') : '按個愛心'}
        </button>
        <button className="react-btn" onClick={() => setOpenC(!openC)}><MessageCircle size={17} strokeWidth={2.6} /> {comments.length || ''} 留言</button>
      </footer>
      {(openC || comments.length > 0) && (
        <div className="comments">
          {comments.map((c) => {
            const p = s.profileOf(c.uid);
            return (
              <div key={c.at} className="comment">
                <Avatar p={p} size={24} />
                <div className="grow"><b>{p.name}</b> <span>{c.text}</span><small className="muted"> · {relTime(c.at)}</small></div>
                {c.uid === s.me && <button className="x-btn" onClick={() => s.deleteComment(d, c.at)} aria-label="刪除留言"><X size={14} /></button>}
              </div>
            );
          })}
          {openC && (
            <div className="comment-input">
              <input placeholder="說點什麼…" value={text} maxLength={300} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && send()} />
              <button className="icon-btn" onClick={send} aria-label="送出"><Send size={17} /></button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

// ---------- 看大圖 ----------
export function PhotoViewer({ s, photos, index, diary, onClose, onOpenDiary }) {
  const [i, setI] = useState(index);
  const [src, setSrc] = useState(null);
  const start = useRef(null);
  const p = photos[i];
  useEffect(() => {
    let alive = true;
    setSrc(null);
    s.getPhoto(p.id).then((d) => alive && setSrc(d || p.thumb)).catch(() => alive && setSrc(p.thumb));
    return () => { alive = false; };
  }, [p.id]); // eslint-disable-line
  useEffect(() => {
    const h = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') setI((x) => Math.max(0, x - 1));
      if (e.key === 'ArrowRight') setI((x) => Math.min(photos.length - 1, x + 1));
    };
    window.addEventListener('keydown', h);
    document.documentElement.classList.add('no-scroll');
    return () => { window.removeEventListener('keydown', h); document.documentElement.classList.remove('no-scroll'); };
  }, [photos.length, onClose]);

  return (
    <div className="viewer" onClick={onClose}
      onTouchStart={(e) => { start.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - (start.current ?? 0);
        if (Math.abs(dx) > 50) setI((x) => Math.min(photos.length - 1, Math.max(0, x + (dx < 0 ? 1 : -1))));
      }}>
      <div className="viewer-top" onClick={(e) => e.stopPropagation()}>
        <span className="pill">{i + 1} / {photos.length}</span>
        {diary && onOpenDiary && <button className="pill light" onClick={() => onOpenDiary(diary)}><BookOpen size={15} /> {fmtLong(diary.date)}</button>}
        <button className="icon-btn" onClick={onClose} aria-label="關閉"><X size={20} strokeWidth={2.6} /></button>
      </div>
      <img src={src || p.thumb} alt="" className={src ? '' : 'blur'} onClick={(e) => e.stopPropagation()} />
      {i > 0 && <button className="viewer-nav left" onClick={(e) => { e.stopPropagation(); setI(i - 1); }} aria-label="上一張"><ChevronLeft size={28} /></button>}
      {i < photos.length - 1 && <button className="viewer-nav right" onClick={(e) => { e.stopPropagation(); setI(i + 1); }} aria-label="下一張"><ChevronRight size={28} /></button>}
    </div>
  );
}
