// 資料層：有設定 Firebase 時使用 Firestore + Google 登入；否則使用 localStorage（本機試用模式）
import { initializeApp } from 'firebase/app';
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut as fbSignOut,
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, collection, onSnapshot, setDoc, updateDoc, deleteDoc, getDoc, Timestamp, arrayUnion, deleteField,
} from 'firebase/firestore';
import { uid as genId } from './utils.js';

const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isCloud = Boolean(cfg.apiKey && cfg.projectId);

// 邀請碼：去掉容易看錯的字（0/O、1/I/L）
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const makeCode = (n = 8) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => CODE_CHARS[b % CODE_CHARS.length]).join('');
export const INVITE_DAYS = 7;

// ============ Firebase 實作 ============
function makeFirebase() {
  const app = initializeApp(cfg);
  const auth = getAuth(app);
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
  const ref = (path) => (path.split('/').length % 2 === 0 ? doc(db, path) : collection(db, path));
  const snapToList = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }));

  return {
    mode: 'cloud',
    DEL: () => deleteField(),
    onAuth: (cb) => onAuthStateChanged(auth, (u) => cb(u ? { uid: u.uid, name: u.displayName || u.email, email: u.email, photo: u.photoURL } : null)),
    signIn: () => signInWithPopup(auth, new GoogleAuthProvider()),
    signOut: () => fbSignOut(auth),
    sub(path, cb, onErr) {
      return onSnapshot(ref(path), (s) => cb(s.docs ? snapToList(s) : s.exists() ? { id: s.id, ...s.data() } : null), onErr || console.error);
    },
    async get(path) {
      const s = await getDoc(doc(db, path));
      return s.exists() ? { id: s.id, ...s.data() } : null;
    },
    newId: () => doc(collection(db, '_')).id,
    set: (path, data, merge = true) => setDoc(doc(db, path), data, { merge }),
    update: (path, data) => updateDoc(doc(db, path), data),
    addToList: (path, field, values) => updateDoc(doc(db, path), { [field]: arrayUnion(...values) }),
    remove: (path) => deleteDoc(doc(db, path)),

    // ---- 情侶綁定 ----
    async createInvite(user, cid) {
      const code = makeCode();
      const expires = new Date(Date.now() + INVITE_DAYS * 86400000);
      await setDoc(doc(db, 'invites', code), { coupleId: cid, createdBy: user.uid, expiresAt: Timestamp.fromDate(expires), createdAt: Date.now() });
      return { code, expiresAt: expires.getTime() };
    },
    async joinWithCode(user, rawCode, profile) {
      const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!code) throw new Error('請輸入邀請碼');
      const inv = await getDoc(doc(db, 'invites', code));
      if (!inv.exists()) throw new Error('找不到這個邀請碼，請確認有沒有打錯');
      const { coupleId, expiresAt } = inv.data();
      if (expiresAt.toMillis() < Date.now()) throw new Error('邀請碼已過期，請另一半重新產生');
      try {
        await updateDoc(doc(db, 'couples', coupleId), {
          members: arrayUnion(user.uid),
          [`profiles.${user.uid}`]: profile,
          joinedWith: code,
          partnerJoinedAt: Date.now(),
        });
      } catch {
        throw new Error('無法加入：這個空間可能已經有兩個人了');
      }
      await setDoc(doc(db, 'users', user.uid), { coupleId }, { merge: true });
      await deleteDoc(doc(db, 'invites', code)).catch(() => {});
      return coupleId;
    },
    deleteInvite: (code) => deleteDoc(doc(db, 'invites', code)).catch(() => {}),
  };
}

// ============ localStorage 實作 ============
function makeLocal() {
  const KEY = 'mycouple-local-db';
  let store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { store = {}; }
  const listeners = new Set();
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(store)); }
    catch { throw new Error('本機模式儲存空間已滿（照片太多），請設定 Firebase 使用雲端'); }
    finally { queueMicrotask(() => listeners.forEach((l) => l())); }
  };
  const isDoc = (p) => p.split('/').length % 2 === 0;
  const read = (path) => {
    if (isDoc(path)) return store[path] ? { id: path.split('/').pop(), ...store[path] } : null;
    const depth = path.split('/').length + 1;
    return Object.keys(store)
      .filter((k) => k.startsWith(path + '/') && k.split('/').length === depth)
      .map((k) => ({ id: k.split('/').pop(), ...store[k] }));
  };
  // 支援 'a.b' 這種欄位路徑（模擬 Firestore update）
  const applyPatch = (obj, data) => {
    const out = structuredClone(obj || {});
    Object.entries(data).forEach(([k, v]) => {
      const parts = k.split('.');
      let cur = out;
      parts.slice(0, -1).forEach((p) => { cur[p] = cur[p] && typeof cur[p] === 'object' ? cur[p] : {}; cur = cur[p]; });
      if (v === undefined) delete cur[parts.at(-1)]; else cur[parts.at(-1)] = v;
    });
    return out;
  };
  const deepMerge = (a, b) => {
    const out = { ...(a || {}) };
    Object.entries(b).forEach(([k, v]) => {
      out[k] = v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k]) ? deepMerge(out[k], v) : v;
    });
    return out;
  };
  const LOCAL_USER = { uid: 'local-user', name: '我', email: '', photo: '' };

  return {
    mode: 'local',
    DEL: () => undefined,
    onAuth(cb) { setTimeout(() => cb(LOCAL_USER), 0); return () => {}; },
    signIn: async () => {},
    signOut: async () => {},
    sub(path, cb) {
      const l = () => cb(read(path));
      listeners.add(l); l();
      return () => listeners.delete(l);
    },
    get: async (path) => read(path),
    newId: genId,
    async set(path, data, merge = true) { store[path] = merge ? deepMerge(store[path], data) : { ...data }; save(); },
    async update(path, data) {
      if (!store[path]) throw new Error('not found');
      store[path] = applyPatch(store[path], data); save();
    },
    async addToList(path, field, values) {
      store[path] = { ...store[path], [field]: [...new Set([...(store[path]?.[field] || []), ...values])] }; save();
    },
    async remove(path) { delete store[path]; save(); },
    async createInvite() { throw new Error('本機試用模式無法邀請另一半，請先設定 Firebase'); },
    async joinWithCode() { throw new Error('本機試用模式無法加入，請先設定 Firebase'); },
    deleteInvite: async () => {},
    // 本機模式專用：清除全部
    async resetAll() { store = {}; save(); },
  };
}

export const backend = isCloud ? makeFirebase() : makeLocal();
