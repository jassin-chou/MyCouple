import { Bell, Check, Heart, MessageCircle } from 'lucide-react';
import { Avatar, Empty, Sheet } from './ui.jsx';
import { Sticker } from '../lib/stickers.jsx';
import { fmtDate, relTime } from '../lib/utils.js';

export const ReminderCount = ({ n }) => (n > 0 ? <span className="remind-count num">{n > 99 ? '99+' : n}</span> : null);

// 首頁上方的橫條：點文字看內容，按「知道了」一次確認全部
export function ReminderBar({ s, onOpen }) {
  const list = s.reminders;
  if (!list.length) return null;
  const likes = list.filter((r) => r.type === 'like').length;
  const comments = list.length - likes;
  const what = [likes && `${likes} 個愛心`, comments && `${comments} 則留言`].filter(Boolean).join('、');
  return (
    <section className="remind-bar">
      <button className="remind-bar-text grow" onClick={onOpen}>
        <Bell size={20} strokeWidth={2.6} />
        <span className="grow"><b>{s.profileOf(list[0].uid).name} 回應了你的日記</b><small>{what} · 點我看</small></span>
      </button>
      <button className="pill-btn" onClick={() => s.ackReminders(list)}><Check size={16} strokeWidth={3} /> 知道了</button>
    </section>
  );
}

export function ReminderSheet({ s, onClose, onOpenDiary }) {
  const list = s.reminders;
  return (
    <Sheet title="提醒" onClose={onClose}>
      {list.length ? (
        <>
          <div className="remind-list">
            {list.map((r) => (
              <button key={r.key} className="remind-item" onClick={() => onOpenDiary(r.diary)}>
                <Avatar p={s.profileOf(r.uid)} size={38} />
                <span className="grow">
                  <b>{r.type === 'like' ? <Heart size={14} fill="currentColor" strokeWidth={0} /> : <MessageCircle size={14} strokeWidth={2.8} />} {s.profileOf(r.uid).name} {r.type === 'like' ? '按了愛心' : '留言了'}</b>
                  {r.text && <span className="remind-text">{r.text}</span>}
                  <small>{relTime(r.at)} · {fmtDate(r.diary.date)} 的日記{r.diary.title ? `「${r.diary.title}」` : ''}</small>
                </span>
                <Sticker name={r.diary.sticker} size={34} />
              </button>
            ))}
          </div>
          <button className="big-btn" onClick={() => { s.ackReminders(list); onClose(); }}><Check size={18} strokeWidth={3} /> 全部知道了</button>
        </>
      ) : <Empty sticker="mood-happy">目前沒有新的提醒</Empty>}
    </Sheet>
  );
}
