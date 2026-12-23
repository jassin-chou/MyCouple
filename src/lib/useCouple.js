// 全站狀態：登入、情侶空間、各種紀錄的訂閱與存取
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { backend } from './backend.js';
import { addDays, todayKey } from './utils.js';
import { buildReminders } from './reminders.js';

const SUBS = ['diaries', 'habits', 'checks', 'anniversaries', 'notebooks', 'notes', 'wishes'];

export const DEFAULT_HABITS = [
  { name: '說早安晚安', icon: 'msg-heart', color: '#FF8FAB', mode: 'each' },
  { name: '說我愛你', icon: 'heart', color: '#F58B8B', mode: 'each' },
  { name: '多喝水', icon: 'droplets', color: '#8EC5E8', mode: 'each' },
  { name: '一起運動', icon: 'dumbbell', color: '#FFD97D', mode: 'together' },
  { name: '視訊／見面', icon: 'handshake', color: '#B9A3E3', mode: 'together' },
];

const photoCache = new Map();

export function useCouple() {
  const [user, setUser] = useState(undefined);
  const [userDoc, setUserDoc] = useState(undefined);
  const [couple, setCouple] = useState(undefined);
  const [data, setData] = useState(() => Object.fromEntries(SUBS.map((k) => [k, []])));
  const [error, setError] = useState('');
  const cidRef = useRef(null);

  useEffect(() => backend.onAuth(setUser), []);

  // 使用者文件 → 目前的情侶空間
  useEffect(() => {
    if (!user) { setUserDoc(user === null ? null : undefined); return undefined; }
    return backend.sub(`users/${user.uid}`, (d) => setUserDoc(d || {}), (e) => { setError(e.message); setUserDoc({}); });
  }, [user]);

  const coupleId = userDoc?.coupleId || null;
  useEffect(() => {
    cidRef.current = coupleId;
    if (userDoc === undefined) { setCouple(undefined); return undefined; }
    if (!coupleId) { setCouple(null); return undefined; }
    setCouple(undefined);
    return backend.sub(`couples/${coupleId}`, (d) => setCouple(d && d.members?.includes(user.uid) ? d : null), () => setCouple(null));
  }, [coupleId, userDoc === undefined]); // eslint-disable-line

  // 情侶空間裡的各種集合
  const isMember = Boolean(couple && user && couple.members?.includes(user.uid));
  useEffect(() => {
    if (!isMember) { setData(Object.fromEntries(SUBS.map((k) => [k, []]))); return undefined; }
    const unsubs = SUBS.map((k) => backend.sub(`couples/${couple.id}/${k}`, (list) => setData((d) => ({ ...d, [k]: list })), (e) => setError(e.message)));
    return () => unsubs.forEach((u) => u && u());
  }, [isMember, couple?.id]); // eslint-disable-line

  const me = user?.uid;
  const partnerId = couple?.members?.find((x) => x !== me) || null;
  const col = (name) => `couples/${cidRef.current}/${name}`;
  const wrap = (fn) => async (...a) => {
    try { return await fn(...a); } catch (e) { setError(e.message || String(e)); throw e; }
  };

  const profileOf = useCallback((id) => {
    const p = couple?.profiles?.[id] || {};
    const mode = p.avatarMode || (p.usePhoto ? 'google' : 'sticker');
    const image = mode === 'upload' ? p.avatarImg || '' : mode === 'google' ? p.photo || '' : '';
    return { uid: id, name: p.nickname || p.name || (id === me ? '我' : 'TA'), avatar: p.avatar || (id === me ? 'bunny' : 'bear'), photo: p.photo || '', birthday: p.birthday || '', image, mode };
  }, [couple?.profiles, me]);

  const checksMap = useMemo(() => Object.fromEntries(data.checks.map((c) => [c.id, c])), [data.checks]);

  // ---------- 情侶空間 ----------
  const myProfile = (nickname) => ({ name: user.name || '', nickname: nickname || user.name || '我', photo: user.photo || '', avatar: 'bunny' });

  const createCouple = wrap(async ({ startDate, nickname, title }) => {
    const cid = backend.newId();
    await backend.set(`couples/${cid}`, {
      owner: me, members: [me], title: title || '我們的小日子', startDate: startDate || todayKey(),
      theme: 'strawberry', fontFamily: 'huninn', fontSize: 'm', holidays: true,
      profiles: { [me]: myProfile(nickname) }, createdAt: Date.now(),
    }, false);
    await backend.set(`users/${me}`, { coupleId: cid });
    cidRef.current = cid;
    await Promise.all(DEFAULT_HABITS.map((h, i) => backend.set(`couples/${cid}/habits/${backend.newId()}`, { ...h, order: i, createdAt: Date.now() })));
    return cid;
  });

  const joinCouple = wrap(async (code, nickname) => backend.joinWithCode(user, code, myProfile(nickname)));

  const createInvite = wrap(async () => {
    if (couple?.invite?.code) await backend.deleteInvite(couple.invite.code);
    const inv = await backend.createInvite(user, couple.id);
    await backend.update(`couples/${couple.id}`, { invite: inv });
    return inv;
  });

  const updateCouple = wrap((patch) => backend.update(`couples/${couple.id}`, { ...patch, updatedAt: Date.now() }));
  const updateProfile = wrap((patch) => backend.update(`couples/${couple.id}`, Object.fromEntries(Object.entries(patch).map(([k, v]) => [`profiles.${me}.${k}`, v]))));

  // ---------- 日記 ----------
  const saveDiary = wrap(async (diary, newPhotos = [], removedIds = []) => {
    const id = diary.id || backend.newId();
    const kept = (diary.photos || []).filter((p) => !removedIds.includes(p.id));
    const added = [];
    for (const p of newPhotos) {
      const pid = backend.newId();
      await backend.set(col(`photos/${pid}`), { data: p.full, w: p.w, h: p.h, author: me, diaryId: id, createdAt: Date.now() }, false);
      photoCache.set(pid, p.full);
      added.push({ id: pid, thumb: p.thumb, w: p.w, h: p.h });
    }
    await Promise.all(removedIds.map((pid) => backend.remove(col(`photos/${pid}`)).catch(() => {})));
    const { id: _ignore, ...rest } = diary;
    const doc = { ...rest, photos: [...kept, ...added], author: diary.author || me, updatedAt: Date.now(), createdAt: diary.createdAt || Date.now() };
    await backend.set(col(`diaries/${id}`), doc, false);
    return id;
  });
  const deleteDiary = wrap(async (d) => {
    await Promise.all((d.photos || []).map((p) => backend.remove(col(`photos/${p.id}`)).catch(() => {})));
    await backend.remove(col(`diaries/${d.id}`));
  });
  const getPhoto = useCallback(async (pid) => {
    if (photoCache.has(pid)) return photoCache.get(pid);
    const d = await backend.get(col(`photos/${pid}`));
    if (d?.data) photoCache.set(pid, d.data);
    return d?.data || null;
  }, []); // eslint-disable-line
  // 愛心存按下的時間（舊資料是 true），提醒才知道先後
  const toggleReaction = wrap((d) => backend.update(col(`diaries/${d.id}`), { [`reactions.${me}`]: d.reactions?.[me] ? backend.DEL() : Date.now() }));
  const addComment = wrap((d, text) => backend.update(col(`diaries/${d.id}`), { comments: [...(d.comments || []), { uid: me, text, at: Date.now() }] }));
  const deleteComment = wrap((d, at) => backend.update(col(`diaries/${d.id}`), { comments: (d.comments || []).filter((c) => !(c.at === at && c.uid === me)) }));

  // ---------- 提醒 ----------
  const reminders = useMemo(() => buildReminders({ diaries: data.diaries, me, seen: userDoc?.seenReminders }), [data.diaries, me, userDoc?.seenReminders]);
  // 「知道了」記在自己的使用者文件，換手機或電腦也同步
  const ackReminders = wrap(async (list) => {
    if (list.length) await backend.addToList(`users/${me}`, 'seenReminders', list.map((r) => r.key));
  });

  // ---------- 打卡 ----------
  const saveHabit = wrap(async (h) => {
    const { id, ...rest } = h;
    await backend.set(col(`habits/${id || backend.newId()}`), { ...rest, order: rest.order ?? data.habits.length, createdAt: rest.createdAt || Date.now() }, false);
  });
  const deleteHabit = wrap((id) => backend.remove(col(`habits/${id}`)));
  const reorderHabits = wrap((ids) => Promise.all(ids.map((id, i) => backend.update(col(`habits/${id}`), { order: i }))));
  const toggleCheck = wrap(async (date, habit) => {
    const cur = checksMap[date]?.[habit.id] || [];
    let next;
    if (habit.mode === 'together') next = cur.length ? [] : [me];
    else next = cur.includes(me) ? cur.filter((x) => x !== me) : [...cur, me];
    await backend.set(col(`checks/${date}`), { [habit.id]: next });
  });

  // ---------- 紀念日 / 願望 / 記事本 ----------
  const saveDoc = (name) => wrap(async (item) => {
    const { id, ...rest } = item;
    const nid = id || backend.newId();
    await backend.set(col(`${name}/${nid}`), { ...rest, updatedAt: Date.now(), createdAt: rest.createdAt || Date.now() }, false);
    return nid;
  });
  const removeDoc = (name) => wrap((id) => backend.remove(col(`${name}/${id}`)));

  const deleteNotebook = wrap(async (nb) => {
    await Promise.all(data.notes.filter((n) => n.notebookId === nb.id).map((n) => backend.remove(col(`notes/${n.id}`))));
    await backend.remove(col(`notebooks/${nb.id}`));
  });

  // ---------- 本機試用：示範資料 ----------
  const seedDemo = wrap(async () => {
    const P = 'local-partner';
    const t = todayKey();
    await backend.update(`couples/${couple.id}`, { members: [me, P], [`profiles.${P}`]: { nickname: '寶貝', avatar: 'bear', birthday: `1998-${addDays(t, 40).slice(5)}` }, startDate: addDays(t, -480) });
    const stickers = ['mood-happy', 'boba-milk', 'mood-love', 'coffee', 'cat', 'ramen', 'sun', 'cake', 'boba-matcha', 'mood-sleepy', 'strawberry', 'heart'];
    const notes = ['今天一起去喝了珍奶，聊了好多以後想去的地方', '下班一起煮晚餐，雖然有點焦但很好吃', '下雨天窩在家看電影', '散步到河堤看夕陽', '偷偷準備了小驚喜'];
    for (let i = 0; i < 26; i++) {
      const d = addDays(t, -Math.floor(i * 1.7));
      const author = i % 3 === 0 ? P : me;
      await backend.set(col(`diaries/${backend.newId()}`), { date: d, author, sticker: stickers[i % stickers.length], title: '', content: notes[i % notes.length], photos: [], createdAt: Date.now() - i * 1e6, updatedAt: Date.now(), reactions: i % 2 ? { [author === me ? P : me]: Date.now() - i * 6e5 } : {}, comments: i === 1 ? [{ uid: P, text: '下次再一起去！', at: Date.now() - 3e5 }] : [] }, false);
    }
    const habits = data.habits;
    for (let i = 0; i < 40; i++) {
      const d = addDays(t, -i);
      const row = {};
      habits.forEach((h, j) => { if ((i * 7 + j * 3) % 5 !== 0) row[h.id] = h.mode === 'together' ? [me] : (i + j) % 4 ? [me, P] : [me]; });
      await backend.set(col(`checks/${d}`), row);
    }
    await backend.set(col(`anniversaries/${backend.newId()}`), { title: '第一次約會', date: addDays(t, -470), repeat: 'yearly', sticker: 'boba-milk', createdAt: Date.now() }, false);
    await backend.set(col(`anniversaries/${backend.newId()}`), { title: '第一次出國旅行', date: addDays(t, -200 + 365 * 0), repeat: 'yearly', sticker: 'plane', createdAt: Date.now() }, false);
    const wishes = [['去北海道看雪', 'travel', 'snow'], ['一起養一隻貓', 'goal', 'cat'], ['吃遍台南小吃', 'food', 'utensils'], ['去墾丁看星星', 'place', 'star'], ['一起學潛水', 'experience', 'waves'], ['存到旅行基金 10 萬', 'goal', 'piggy']];
    for (const [i, [title, cat, icon]] of wishes.entries()) {
      await backend.set(col(`wishes/${backend.newId()}`), { title, cat, icon, note: '', done: i === 2, doneDate: i === 2 ? addDays(t, -30) : '', createdBy: i % 2 ? P : me, createdAt: Date.now() - i * 1000 }, false);
    }
    const nb1 = backend.newId(), nb2 = backend.newId();
    await backend.set(col(`notebooks/${nb1}`), { owner: me, title: '想對你說的話', icon: 'heart', color: '#FF8FAB', createdAt: Date.now() }, false);
    await backend.set(col(`notebooks/${nb2}`), { owner: P, title: '寶貝的食譜', icon: 'chef', color: '#FFD97D', createdAt: Date.now() }, false);
    await backend.set(col(`notes/${backend.newId()}`), { owner: me, notebookId: nb1, title: '謝謝你', content: '謝謝你總是在我累的時候陪著我。', createdAt: Date.now(), updatedAt: Date.now() }, false);
    await backend.set(col(`notes/${backend.newId()}`), { owner: P, notebookId: nb2, title: '番茄炒蛋', content: '1. 蛋先炒到半熟盛起\n2. 番茄炒軟加一點糖\n3. 蛋倒回去拌一拌', createdAt: Date.now(), updatedAt: Date.now() }, false);
  });

  return {
    mode: backend.mode, user, userDoc, couple, me, partnerId, isMember, error, setError, profileOf, checksMap,
    ...data,
    signIn: wrap(() => backend.signIn()), signOut: wrap(() => backend.signOut()),
    createCouple, joinCouple, createInvite, updateCouple, updateProfile,
    saveDiary, deleteDiary, getPhoto, toggleReaction, addComment, deleteComment,
    reminders, ackReminders,
    saveHabit, deleteHabit, reorderHabits, toggleCheck,
    saveAnniversary: saveDoc('anniversaries'), deleteAnniversary: removeDoc('anniversaries'),
    saveWish: saveDoc('wishes'), deleteWish: removeDoc('wishes'),
    saveNotebook: saveDoc('notebooks'), deleteNotebook,
    saveNote: saveDoc('notes'), deleteNote: removeDoc('notes'),
    seedDemo, resetLocal: backend.resetAll,
  };
}
