import { useEffect, useMemo, useState } from 'react';
import { Plus, ChevronLeft, Pencil, Trash2, Lock, Eye } from 'lucide-react';
import { Sheet, IconPicker, Swatches, Empty, Avatar } from '../components/ui.jsx';
import { Icon } from '../lib/icons.jsx';
import { relTime } from '../lib/utils.js';

export default function Notebooks({ s, toast, isDesktop }) {
  const [openId, setOpenId] = useState(null);
  const [noteId, setNoteId] = useState(null);
  const [editNb, setEditNb] = useState(null);
  const nb = s.notebooks.find((x) => x.id === openId);
  useEffect(() => { if (openId && !nb) setOpenId(null); }, [openId, nb]);

  const counts = useMemo(() => {
    const m = {};
    s.notes.forEach((n) => { m[n.notebookId] = (m[n.notebookId] || 0) + 1; });
    return m;
  }, [s.notes]);
  const lastUpdate = (id) => Math.max(0, ...s.notes.filter((n) => n.notebookId === id).map((n) => n.updatedAt || 0));

  const owners = [s.me, s.partnerId].filter(Boolean);
  const shelf = (owner) => {
    const p = s.profileOf(owner);
    const list = s.notebooks.filter((x) => x.owner === owner).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    const mine = owner === s.me;
    return (
      <section key={owner} className="shelf">
        <h2 className="shelf-title"><Avatar p={p} size={30} /> {mine ? '我的記事本' : `${p.name} 的記事本`} <small className="muted">{mine ? <><Pencil size={12} /> 可編輯</> : <><Eye size={12} /> 只能看</>}</small></h2>
        <div className="nb-grid">
          {list.map((x) => (
            <button key={x.id} className={`nb-card ${openId === x.id ? 'on' : ''}`} style={{ '--nb': x.color }} onClick={() => { setOpenId(x.id); setNoteId(null); }}>
              <span className="nb-spine" />
              <span className="nb-icon"><Icon name={x.icon} size={26} /></span>
              <b>{x.title}</b>
              <small>{counts[x.id] || 0} 篇{lastUpdate(x.id) ? ` · ${relTime(lastUpdate(x.id))}` : ''}</small>
            </button>
          ))}
          {mine && <button className="nb-card add" onClick={() => setEditNb({ title: '', icon: 'notebook', color: '#FF8FAB', owner: s.me })}><Plus size={28} strokeWidth={2.6} /><b>新記事本</b></button>}
          {!mine && !list.length && <p className="muted">TA 還沒有建立記事本</p>}
        </div>
      </section>
    );
  };

  const detail = nb && (
    <NotebookView key={nb.id} s={s} nb={nb} noteId={noteId} setNoteId={setNoteId} onBack={() => setOpenId(null)} onEdit={() => setEditNb(nb)} toast={toast} isDesktop={isDesktop} />
  );

  return (
    <div className="page notebooks-page">
      {(!nb || isDesktop) && (
        <div className="page-head">
          <h1 className="page-title">記事本</h1>
          <span className="muted">各自的小本子，兩個人都看得到</span>
        </div>
      )}
      {isDesktop ? (
        <div className="nb-layout">
          <div className="nb-shelves">{owners.map(shelf)}</div>
          <div className="nb-detail">{detail || <Empty sticker="book">點左邊的記事本打開來看看</Empty>}</div>
        </div>
      ) : (nb ? detail : owners.map(shelf))}
      {editNb && <NotebookEditor s={s} initial={editNb} onClose={() => setEditNb(null)} toast={toast} onDeleted={() => setOpenId(null)} />}
    </div>
  );
}

function NotebookView({ s, nb, noteId, setNoteId, onBack, onEdit, toast, isDesktop }) {
  const mine = nb.owner === s.me;
  const notes = s.notes.filter((n) => n.notebookId === nb.id).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const [draft, setDraft] = useState(null);
  const note = draft || notes.find((n) => n.id === noteId);
  const owner = s.profileOf(nb.owner);

  if (note && !isDesktop) return <NoteEditor key={note.id || 'new'} s={s} note={note} mine={mine} onBack={() => { setDraft(null); setNoteId(null); }} toast={toast} onSaved={(id) => { setDraft(null); setNoteId(id); }} />;

  return (
    <div className="nb-view">
      <div className="nb-head" style={{ '--nb': nb.color }}>
        <button className="icon-btn" onClick={onBack} aria-label="返回"><ChevronLeft size={20} strokeWidth={2.8} /></button>
        <span className="nb-icon"><Icon name={nb.icon} size={22} /></span>
        <div className="grow"><b>{nb.title}</b><small>{owner.name} 的記事本{mine ? '' : ' · 只能看'}</small></div>
        {mine && <button className="icon-btn" onClick={onEdit} aria-label="編輯記事本"><Pencil size={17} /></button>}
      </div>
      <div className={isDesktop ? 'nb-split' : ''}>
        <div className="note-list">
          {mine && <button className="note-item add" onClick={() => { setDraft({ title: '', content: '', notebookId: nb.id, owner: s.me }); setNoteId(null); }}><Plus size={18} strokeWidth={3} /> 新增一頁</button>}
          {notes.map((n) => (
            <button key={n.id} className={`note-item ${note?.id === n.id ? 'on' : ''}`} onClick={() => { setDraft(null); setNoteId(n.id); }}>
              <b>{n.title || '（無標題）'}</b>
              <span>{(n.content || '').slice(0, 60)}</span>
              <small className="muted">{relTime(n.updatedAt || n.createdAt)}</small>
            </button>
          ))}
          {!notes.length && !mine && <Empty sticker="ghost">這本還是空的</Empty>}
        </div>
        {isDesktop && (note
          ? <NoteEditor key={note.id || 'new'} s={s} note={note} mine={mine} toast={toast} onSaved={(id) => { setDraft(null); setNoteId(id); }} onDeleted={() => setNoteId(null)} />
          : <div className="note-paper empty"><p className="muted">選一頁來看{mine ? '，或新增一頁' : ''}</p></div>)}
      </div>
    </div>
  );
}

function NoteEditor({ s, note, mine, onBack, toast, onSaved, onDeleted }) {
  const [n, setN] = useState(note);
  const dirty = n.title !== note.title || n.content !== note.content;
  const save = async () => {
    const id = await s.saveNote({ ...n, title: n.title.trim() });
    toast('已儲存'); onSaved?.(id);
  };
  const del = async () => {
    if (!confirm('刪除這一頁？')) return;
    await s.deleteNote(n.id); toast('已刪除'); onDeleted?.(); onBack?.();
  };
  return (
    <div className="note-paper">
      <div className="note-tools">
        {onBack && <button className="icon-btn" onClick={() => { if (!dirty || confirm('還沒儲存，要離開嗎？')) onBack(); }} aria-label="返回"><ChevronLeft size={20} strokeWidth={2.8} /></button>}
        <span className="grow muted">{mine ? (n.id ? `最後修改 ${relTime(note.updatedAt || note.createdAt)}` : '新的一頁') : <><Lock size={12} /> 這是 TA 的記事本，只能看</>}</span>
        {mine && n.id && <button className="mini danger" onClick={del} aria-label="刪除"><Trash2 size={15} /></button>}
        {mine && <button className="pill-btn small" disabled={!dirty} onClick={save}>儲存</button>}
      </div>
      {mine ? (
        <>
          <input className="note-title" placeholder="標題" value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} />
          <textarea className="note-body" placeholder="寫點什麼…" value={n.content} onChange={(e) => setN({ ...n, content: e.target.value })} />
        </>
      ) : (
        <>
          <h3 className="note-title">{n.title || '（無標題）'}</h3>
          <div className="note-body read">{n.content}</div>
        </>
      )}
    </div>
  );
}

function NotebookEditor({ s, initial, onClose, toast, onDeleted }) {
  const [nb, setNb] = useState(initial);
  const set = (p) => setNb((x) => ({ ...x, ...p }));
  const save = async () => {
    if (!nb.title.trim()) { toast('幫記事本取個名字吧'); return; }
    await s.saveNotebook({ ...nb, title: nb.title.trim(), owner: s.me });
    toast('已儲存'); onClose();
  };
  const del = async () => {
    if (!confirm(`刪除「${nb.title}」和裡面所有內容？`)) return;
    await s.deleteNotebook(nb); toast('已刪除'); onDeleted(); onClose();
  };
  return (
    <Sheet title={nb.id ? '編輯記事本' : '新記事本'} onClose={onClose}>
      <div className="form">
        <div className="cat-preview"><span className="nb-icon big" style={{ background: nb.color }}><Icon name={nb.icon} size={28} /></span><input placeholder="例如：想對你說的話、食譜、旅行筆記" value={nb.title} maxLength={24} onChange={(e) => set({ title: e.target.value })} /></div>
        <div className="label">封面顏色</div>
        <Swatches value={nb.color} onChange={(c) => set({ color: c })} />
        <div className="label">圖示</div>
        <IconPicker value={nb.icon} color={nb.color} onChange={(v) => set({ icon: v })} />
        <button className="big-btn" onClick={save}>儲存</button>
        {nb.id && <button className="big-btn danger" onClick={del}><Trash2 size={17} /> 刪除記事本</button>}
      </div>
    </Sheet>
  );
}
