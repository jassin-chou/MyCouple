import { useMemo, useState } from 'react';
import { Search as SearchIcon, PenLine } from 'lucide-react';
import { DiaryCard } from '../components/Diary.jsx';
import { Seg, Empty } from '../components/ui.jsx';

export default function DiaryPage({ s, onWrite, onEdit, onPhoto, toast }) {
  const [tab, setTab] = useState('feed');
  const [who, setWho] = useState('all');
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return [...s.diaries]
      .filter((d) => who === 'all' || (who === 'me' ? d.author === s.me : d.author !== s.me))
      .filter((d) => !kw || `${d.title} ${d.content}`.toLowerCase().includes(kw) || d.date.includes(kw))
      .sort((a, b) => (a.date === b.date ? (b.createdAt || 0) - (a.createdAt || 0) : a.date < b.date ? 1 : -1));
  }, [s.diaries, who, q, s.me]);

  const months = useMemo(() => {
    const map = new Map();
    list.forEach((d) => { const k = d.date.slice(0, 7); if (!map.has(k)) map.set(k, []); map.get(k).push(d); });
    return [...map.entries()];
  }, [list]);

  const photos = useMemo(() => list.flatMap((d) => (d.photos || []).map((p) => ({ ...p, diary: d }))), [list]);
  const partnerName = s.partnerId ? s.profileOf(s.partnerId).name : 'TA';

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">我們的日記</h1>
        <button className="pill-btn" onClick={() => onWrite()}><PenLine size={16} strokeWidth={2.6} /> 寫日記</button>
      </div>
      <div className="toolbar">
        <Seg value={tab} onChange={setTab} options={[['feed', `日記 ${list.length}`], ['album', `相簿 ${photos.length}`]]} />
        <Seg value={who} onChange={setWho} className="small" options={[['all', '全部'], ['me', '我的'], ['partner', partnerName]]} />
        <div className="search-input grow"><SearchIcon size={18} /><input placeholder="搜尋日記內容或日期" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>

      {tab === 'feed' && (
        months.length
          ? months.map(([k, ds]) => (
            <section key={k} className="month-section">
              <h2 className="month-label"><span className="num">{k.slice(0, 4)}</span> 年 <span className="num">{Number(k.slice(5))}</span> 月 <small>{ds.length} 篇</small></h2>
              <div className="diary-list masonry">{ds.map((d) => <DiaryCard key={d.id} s={s} d={d} onEdit={onEdit} onPhoto={onPhoto} toast={toast} />)}</div>
            </section>
          ))
          : <Empty sticker="book" action={<button className="big-btn" onClick={() => onWrite()}>寫第一篇日記</button>}>{q ? '找不到符合的日記' : '還沒有日記，記下今天的小事吧！'}</Empty>
      )}

      {tab === 'album' && (
        photos.length
          ? <div className="album">{photos.map((p) => {
            const ps = p.diary.photos;
            return <button key={p.id} onClick={() => onPhoto(ps, ps.findIndex((x) => x.id === p.id), p.diary)}><img src={p.thumb} alt="" loading="lazy" /><span>{p.diary.date.slice(5).replace('-', '/')}</span></button>;
          })}</div>
          : <Empty sticker="camera">還沒有照片，寫日記時可以放照片喔</Empty>
      )}
    </div>
  );
}
