import { useEffect, useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { Sheet, IconPicker, Swatches, Empty, Avatar } from '../components/ui.jsx';
import { Icon } from '../lib/icons.jsx';
import { relTime } from '../lib/utils.js';

// 記事本：桌機「清單 | 頁面列表 | 內容」三欄，手機逐層點進去
export default function Notebooks({ s, toast, isDesktop }) {
  const [openId, setOpenId] = useState(null);
  const [noteId, setNoteId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [editNb, setEditNb] = useState(null);
  const nb = s.notebooks.find((x) => x.id === openId);
  useEffect(() => { if (openId && !nb) setOpenId(null); }, [openId, nb]);

  const notesOf = (id) => s.notes.filter((n) => n.notebookId === id).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const owners = [s.me, s.partnerId].filter(Boolean);
  const openNb = (id) => { setOpenId(id); setNoteId(null); setDraft(null); };

  const list = (
    <div className="nb-list card">
      {owners.map((owner) => {
        const p = s.profileOf(owner);
        const mine = owner === s.me;
        const books = s.notebooks.filter((x) => x.owner === owner).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        return (
          <section key={owner} className="nb-group">
            <div className="nb-group-head">
              <Avatar p={p} size={26} />
              <b className="grow">{mine ? '我的記事本' : `${p.name} 的記事本`}</b>
              {mine && <button className="pill-btn small" onClick={() => setEditNb({ title: '', icon: 'notebook', color: '#FF8FAB', owner: s.me })}><Plus size={14} strokeWidth={3} /> 新增</button>}
            </div>
            {books.map((x) => {
              const ns = notesOf(x.id);
              return (
                <button key={x.id} className={`nb-row ${openId === x.id ? 'on' : ''}`} onClick={() => openNb(x.id)}>
                  <span className="nb-swatch" style={{ background: x.color }}><Icon name={x.icon} size={18} /></span>
                  <span className="grow">
                    <b>{x.title}</b>
                    <small className="muted">{ns.length} 頁{ns[0] ? ` · ${relTime(ns[0].updatedAt || ns[0].createdAt)}更新` : ''}</small>
                  </span>
                  <ChevronRight size={18} className="chev" />
                </button>
              );
            })}
            {!books.length && <p className="nb-none muted">{mine ? '還沒有記事本，按「新增」建立一本' : '還沒有建立記事本'}</p>}
          </section>
        );
      })}
    </div>
  );

  const mine = nb?.owner === s.me;
  const notes = nb ? notesOf(nb.id) : [];
  const note = draft || notes.find((n) => n.id === noteId);
  const newPage = () => { setDraft({ title: '', content: '', notebookId: nb.id, owner: s.me }); setNoteId(null); };

  const header = nb && (
    <div className="nb-head" style={{ '--nb': nb.color }}>
      {!isDesktop && <button className="icon-btn" onClick={() => setOpenId(null)} aria-label="返回"><ChevronLeft size={20} strokeWidth={2.8} /></button>}
      <span className="nb-swatch big"><Icon name={nb.icon} size={22} /></span>
      <div className="grow"><b>{nb.title}</b><small>{s.profileOf(nb.owner).name} · {notes.length} 頁</small></div>
      {mine && <button className="icon-btn" onClick={() => setEditNb(nb)} aria-label="編輯記事本"><Pencil size={17} /></button>}
    </div>
  );

  const pages = nb && (
    <div className="note-list">
      {mine && <button className="note-item add" onClick={newPage}><Plus size={18} strokeWidth={3} /> 新增一頁</button>}
      {notes.map((n) => (
        <button key={n.id} className={`note-item ${note?.id === n.id ? 'on' : ''}`} onClick={() => { setDraft(null); setNoteId(n.id); }}>
          <b>{n.title || '（無標題）'}</b>
          <span>{(n.content || '').replace(/\n/g, ' ').slice(0, 60) || '（空白）'}</span>
          <small className="muted">{relTime(n.updatedAt || n.createdAt)}</small>
        </button>
      ))}
      {!notes.length && !mine && <p className="muted center">這本還是空的</p>}
    </div>
  );

  const editor = note && (
    <NoteEditor key={note.id || 'new'} s={s} note={note} mine={mine} toast={toast}
      onBack={isDesktop ? null : () => { setDraft(null); setNoteId(null); }}
      onSaved={(id) => { setDraft(null); setNoteId(id); }} onDeleted={() => { setDraft(null); setNoteId(null); }} />
  );

  let body;
  if (isDesktop) {
    body = (
      <div className="nb-layout">
        {list}
        <div className="nb-detail">
          {nb ? (
            <>
              {header}
              <div className="nb-split">
                {pages}
                {editor || <div className="note-paper empty"><p className="muted">{notes.length ? '選一頁來看' : mine ? '按「新增一頁」開始寫' : '這本還是空的'}</p></div>}
              </div>
            </>
          ) : <Empty sticker="book">選一本記事本打開來看看</Empty>}
        </div>
      </div>
    );
  } else if (nb && note) body = editor;
  else if (nb) body = <div className="nb-detail">{header}{pages}</div>;
  else body = list;

  return (
    <div className="page notebooks-page">
      {(isDesktop || !nb) && (
        <div className="page-head">
          <h1 className="page-title">記事本</h1>
          <span className="muted">各自寫自己的本子，兩個人都看得到</span>
        </div>
      )}
      {body}
      {editNb && <NotebookEditor s={s} initial={editNb} onClose={() => setEditNb(null)} toast={toast} onSaved={(id) => openNb(id)} onDeleted={() => setOpenId(null)} />}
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
    await s.deleteNote(n.id); toast('已刪除'); onDeleted?.();
  };
  const author = s.profileOf(note.owner);
  return (
    <div className="note-paper">
      <div className="note-tools">
        {onBack && <button className="icon-btn" onClick={() => { if (!dirty || confirm('還沒儲存，要離開嗎？')) onBack(); }} aria-label="返回"><ChevronLeft size={20} strokeWidth={2.8} /></button>}
        <span className="grow muted">{n.id ? `${mine ? '' : `${author.name} · `}${relTime(note.updatedAt || note.createdAt)}更新` : '新的一頁'}</span>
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

function NotebookEditor({ s, initial, onClose, toast, onSaved, onDeleted }) {
  const [nb, setNb] = useState(initial);
  const set = (p) => setNb((x) => ({ ...x, ...p }));
  const save = async () => {
    if (!nb.title.trim()) { toast('幫記事本取個名字吧'); return; }
    const id = await s.saveNotebook({ ...nb, title: nb.title.trim(), owner: s.me });
    toast('已儲存'); onSaved(id); onClose();
  };
  const del = async () => {
    if (!confirm(`刪除「${nb.title}」和裡面所有內容？`)) return;
    await s.deleteNotebook(nb); toast('已刪除'); onDeleted(); onClose();
  };
  return (
    <Sheet title={nb.id ? '編輯記事本' : '新記事本'} onClose={onClose}>
      <div className="form">
        <div className="cat-preview"><span className="nb-swatch xl" style={{ background: nb.color }}><Icon name={nb.icon} size={28} /></span><input placeholder="例如：想對你說的話、食譜、旅行筆記" value={nb.title} maxLength={24} onChange={(e) => set({ title: e.target.value })} /></div>
        <div className="label">顏色</div>
        <Swatches value={nb.color} onChange={(c) => set({ color: c })} />
        <div className="label">圖示</div>
        <IconPicker value={nb.icon} color={nb.color} onChange={(v) => set({ icon: v })} />
        <button className="big-btn" onClick={save}>儲存</button>
        {nb.id && <button className="big-btn danger" onClick={del}><Trash2 size={17} /> 刪除記事本</button>}
      </div>
    </Sheet>
  );
}

