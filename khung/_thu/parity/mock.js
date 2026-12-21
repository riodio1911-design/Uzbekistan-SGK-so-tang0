/* Giả lập window.claude.use cho thử parity (dùng chung cho bản mẫu Adabiyot 11 và Văn học 11).
   - db: kho trong localStorage ('__mockdb') dùng chung mọi trang cùng origin trong một ngữ cảnh trình duyệt,
         onSnapshot nhận cả thay đổi từ trang khác (sự kiện storage). Không kiểm quyền (mọi người = admin) — giới hạn đã biết.
   - user: vai lấy từ window.__ROLE ('gv' | 'hs'), đặt bằng page.addInitScript trước khi mở trang.
   - sample: trả lời giả, đếm số lần gọi ở window.__AI; sample.json trả [] / {} tuỳ lời nhắc.
   - room: hai trang (cùng origin) gặp nhau qua BroadcastChannel; API join(name) -> {peers, onPeers, presence, leave}.
   - tts / dictation / downloads / assets: ghi nhận lời gọi ở window.__CALLS. */
module.exports = function MOCK() {
  const CALLS = window.__CALLS = []; window.__AI = 0;
  const KEY = '__mockdb';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  const subs = {}; // path -> [fn]
  const csubs = {}; // collection -> [fn]
  const clone = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
  const snap = (p, d) => ({exists: d !== undefined && d !== null, id: p.split('/').pop(), ref: {path: p}, data: () => clone(d)});
  const fire = (p) => {
    const s = load();
    (subs[p] || []).forEach(f => { try { f(snap(p, s[p])); } catch (e) {} });
    const c = p.split('/').slice(0, -1).join('/');
    (csubs[c] || []).forEach(f => { try { f(qsnap(c, s)); } catch (e) {} });
  };
  const qsnap = (c, s) => { const docs = Object.keys(s).filter(k => k.startsWith(c + '/') && k.split('/').length === c.split('/').length + 1).map(k => snap(k, s[k])); return {docs, size: docs.length, empty: !docs.length, forEach: f => docs.forEach(f)}; };
  addEventListener('storage', e => { if (e.key !== KEY) return; Object.keys(subs).forEach(fire); });
  const merge = (a, b) => { const o = Object.assign({}, a || {}); for (const k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && b[k].__delete__) delete o[k]; else o[k] = b[k]; } return o; };
  const doc = p => ({
    path: p, id: p.split('/').pop(),
    get: async () => snap(p, load()[p]),
    set: async (d, o) => { const s = load(); s[p] = o && o.merge ? merge(s[p], clone(d)) : clone(d); save(s); CALLS.push(['db.set', p]); fire(p); },
    update: async d => { const s = load(); if (s[p] === undefined) { const e = new Error('not found'); e.code = 'not_found'; throw e; } s[p] = merge(s[p], clone(d)); save(s); CALLS.push(['db.update', p]); fire(p); },
    delete: async () => { const s = load(); delete s[p]; save(s); CALLS.push(['db.delete', p]); fire(p); },
    onSnapshot: (f, err) => { (subs[p] = subs[p] || []).push(f); setTimeout(() => f(snap(p, load()[p])), 0); return () => { subs[p] = (subs[p] || []).filter(x => x !== f); }; }
  });
  const collection = c => ({
    get: async () => qsnap(c, load()),
    doc: id => doc(c + '/' + id),
    add: async d => { const id = Math.random().toString(36).slice(2, 10); await doc(c + '/' + id).set(d); return {id}; },
    onSnapshot: f => { (csubs[c] = csubs[c] || []).push(f); setTimeout(() => f(qsnap(c, load())), 0); return () => {}; },
    where: () => collection(c), orderBy: () => collection(c), limit: () => collection(c)
  });
  const db = {doc, collection};
  const role = () => window.__ROLE || 'hs';
  const user = {
    id: async () => role() === 'gv' ? 'u_gv' : (window.__UID || 'u_hs1'),
    me: async () => ({id: role() === 'gv' ? 'u_gv' : (window.__UID || 'u_hs1'), name: role() === 'gv' ? 'Cô giáo Thử' : 'Học sinh Thử'}),
    name: async () => role() === 'gv' ? 'Cô giáo Thử' : 'Học sinh Thử',
    canEdit: async () => role() === 'gv'
  };
  const sample = async (input, o = {}) => {
    window.__AI++; CALLS.push(['sample', typeof input === 'string' ? input.slice(0, 80) : 'msgs']);
    const t = '[AI giả lập] Em hãy đọc lại đoạn văn và tự hỏi: chi tiết nào làm em dừng lại? (trang 12)';
    if (o.onText) { try { o.onText({text: t.slice(0, 20)}); o.onText({text: t}); } catch (e) {} }
    return {text: t};
  };
  sample.json = async (input) => {
    window.__AI++; const s = String(typeof input === 'string' ? input : JSON.stringify(input));
    CALLS.push(['sample.json', s.slice(0, 80)]);
    if (/array|JSON array|\[\s*\{/i.test(s)) return [];
    return {};
  };
  const tts = {speak: async (t) => { CALLS.push(['tts.speak', String(t).slice(0, 40)]); }, stop() { CALLS.push(['tts.stop']); }};
  const dl = {save: async (o) => { CALLS.push(['downloads.save', o && o.filename]); window.__DL = o; }};
  const listeners = {f: [], s: []};
  const dictation = {
    start: async () => { CALLS.push(['dict.start']); listeners.s.forEach(f => f({state: 'listening'})); setTimeout(() => { listeners.f.forEach(f => f({text: 'lời đọc giả lập'})); listeners.s.forEach(f => f({state: 'idle'})); }, 200); },
    stop: async () => { CALLS.push(['dict.stop']); listeners.s.forEach(f => f({state: 'idle'})); },
    onFinal: f => { listeners.f.push(f); return () => {}; }, onState: f => { listeners.s.push(f); return () => {}; }, onPartial: f => () => {}
  };
  const assets = {upload: async (b) => { CALLS.push(['assets.upload']); return {id: 'blobthu', url: '/_blob/blobthu'}; }, put: async () => ({id: 'blobthu', url: '/_blob/blobthu'})};
  // room qua BroadcastChannel
  const me = Math.random().toString(36).slice(2, 8);
  const room = {join: async name => {
    CALLS.push(['room.join', name]);
    const bc = new BroadcastChannel('mockroom-' + name); const peers = {}; let mine = {}; const cbs = [];
    const list = () => [{peer: me, sameTab: true, presence: mine}, ...Object.entries(peers).map(([peer, presence]) => ({peer, sameTab: false, presence}))];
    const emit = () => cbs.forEach(f => { try { f({peers: list()}); } catch (e) {} });
    bc.onmessage = e => { const m = e.data; if (m.t === 'p') { peers[m.peer] = m.presence; emit(); } else if (m.t === 'hi') { bc.postMessage({t: 'p', peer: me, presence: mine}); } else if (m.t === 'bye') { delete peers[m.peer]; emit(); } };
    bc.postMessage({t: 'hi', peer: me});
    return {peers: list, onPeers: f => { cbs.push(f); return () => {}; }, presence: async p => { mine = p; bc.postMessage({t: 'p', peer: me, presence: p}); emit(); }, leave: () => { bc.postMessage({t: 'bye', peer: me}); bc.close(); }, on: () => () => {}};
  }};
  const caps = {db, user, sample, tts, dictation, downloads: dl, assets, room};
  window.claude = {use: async n => { CALLS.push(['use', n]); if (window.__NOCAP && window.__NOCAP.includes(n)) return null; return caps[n] ?? null; }};
};
