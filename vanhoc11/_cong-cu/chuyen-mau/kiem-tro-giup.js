#!/usr/bin/env node
/* kiem-tro-giup.js – thử từng bước của bài trợ giúp (vanhoc11/_tu-mau/helpdata.json) trên bản dựng khung, bằng Playwright.
   python3 -I khung/build.py --book vanhoc11 --out /tmp/vh11-tg      # bản dựng tạm (không đụng khung/dist)
   node vanhoc11/_cong-cu/chuyen-mau/kiem-tro-giup.js /tmp/vh11-tg vanhoc11/_tu-mau
   Ra: <_tu-mau>/kiem-tro-giup.json {t, bai:{id: {vai, buoc:[{sel, desk, mob}], thieu:[bộ chọn không thấy ở máy tính]}}}
   Làm như HELP của khung: chuyển màn theo `go`, không thấy thì bấm `pre` rồi tìm lại. Bài chỉ có lời được thử bằng `can`.
   Một bước "thiếu" khi không thấy ở cả máy tính lẫn điện thoại (nút chỉ có trên điện thoại như ☰ ⋯ vẫn tính là có).
   Phép thử `can` (tính năng chỉ hiện theo trạng thái: nút Màn giáo viên khi lớp trực tiếp chạy, nút rẽ nhánh sau checkpoint)
   chấp nhận thêm mã: thuộc tính có trong index.html của bản dựng (ghi `ma: true`).
   Giả lập window.claude (db/user/sample) như khung/_thu/chay.js; GV = canEdit true. Kịch bản không chứa nội dung sách. */
'use strict';
const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const [dir, tu] = process.argv.slice(2);
if (!dir || !tu) { console.error('cách dùng: kiem-tro-giup.js <dist> <vanhoc11/_tu-mau>'); process.exit(2); }
const HTML = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const inCode = sel => { const m = sel.match(/\[([\w-]+)(?:="([^"]*)")?\]\s*$/); if (!m) return false; return m[2] === undefined ? new RegExp(m[1] + '[=\\s>]').test(HTML) : HTML.includes(`${m[1]}="${m[2]}"`) || HTML.includes(`${m[1]}=\\"${m[2]}\\"`); };
const HD = JSON.parse(fs.readFileSync(path.join(tu, 'helpdata.json'), 'utf8'));
const MIME = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp'};
const srv = http.createServer((q, r) => { const p = path.join(dir, decodeURIComponent(q.url.split('?')[0].split('#')[0]).replace(/^\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': MIME[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
const MOCK = isT => `(() => { const store = {};
  const snap = (id, d) => ({exists: d !== undefined, id, data: () => JSON.parse(JSON.stringify(d))});
  const doc = p => ({get: async () => snap(p.split('/').pop(), store[p]), set: async d => { store[p] = JSON.parse(JSON.stringify(d)); }, update: async d => { store[p] = Object.assign(store[p] || {}, d); }, delete: async () => { delete store[p]; }, onSnapshot: f => { f(snap(p, store[p])); return () => {}; }});
  const col = c => ({get: async () => ({docs: []}), onSnapshot: f => { f({docs: []}); return () => {}; }, doc: id => doc(c + '/' + id)});
  const db = {doc, collection: col};
  const sample = async () => ({text: 'AI'}); sample.json = async () => [];
  window.claude = {use: async n => ({sample, db, user: {id: async () => 'u_thu', me: async () => ({name: 'Thu'}), canEdit: async () => ${isT}}, tts: {speak: async () => {}, stop() {}}, dictation: null, downloads: {save: async () => {}}})[n] ?? null};
})();`;
const seen = sel => { try { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return !!(e.offsetParent || r.width || r.height); } catch (x) { return false; } };
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch(); const out = {t: new Date().toISOString(), bai: {}};
  const pages = {};
  const page = async (isT, w, h) => {
    const k = `${isT}-${w}`; if (pages[k]) return pages[k];
    const ctx = await b.newContext({viewport: {width: w, height: h}}); await ctx.addInitScript(MOCK(isT));
    const pg = await ctx.newPage(); pg.on('dialog', d => d.dismiss().catch(() => {}));
    await pg.goto(base); await pg.waitForSelector('.home', {timeout: 20000}); await pg.waitForTimeout(500);
    return (pages[k] = pg);
  };
  const go = async (pg, w) => {
    if (!w) return;
    await pg.evaluate(async w => {
      document.getElementById('pres') && !document.getElementById('pres').hidden && document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
      if (w === 'unit') KH.go('unit', {id: (KH.B.units.find(u => u.id === 'c03-l01') || KH.B.units[0]).id}); else if (KH.views[w]) KH.go(w);
    }, w).catch(() => {});
    await pg.waitForTimeout(700);
  };
  const probe = async (pg, sel, o) => {
    await go(pg, o.go);
    let ok = await pg.evaluate(seen, sel).catch(() => false);
    if (!ok && o.pre) {
      for (const p of [].concat(o.pre)) { await pg.evaluate(p => { const e = document.querySelector(p); if (e) e.click(); }, p).catch(() => {}); await pg.waitForTimeout(500); }
      ok = await pg.evaluate(seen, sel).catch(() => false);
      await pg.keyboard.press('Escape').catch(() => {});   // đóng trình chiếu / bảng vừa mở
      await pg.evaluate(() => { const p = document.getElementById('pres'); if (p && !p.hidden) document.querySelector('[data-pk="x"]')?.click(); }).catch(() => {});
    }
    return ok;
  };
  for (const a of HD.arts) {
    const isT = a.role === 'gv';
    const D = await page(isT, 1280, 800), M = await page(isT, 390, 844);
    const steps = a.s.filter(s => s[2]).map(s => [s[2], s[3] || {}, 0]).concat((a.can || []).map(([s, o]) => [s, o || {}, 1]));
    const r = {vai: isT ? 'gv' : 'hs', buoc: [], thieu: []};
    for (const [sel, o, can] of steps) {
      const desk = await probe(D, sel, o), mob = await probe(M, sel, o), ma = !!can && !desk && !mob && inCode(sel);
      r.buoc.push({sel, desk, mob, ...(can ? {can: true, ma} : {})}); if (!desk && !mob && !ma && !r.thieu.includes(sel)) r.thieu.push(sel);
    }
    out.bai[a.id] = r;
    console.log((r.thieu.length ? 'CHỜ ' : 'ok   ') + a.id.padEnd(11) + ' ' + r.buoc.filter(x => x.desk || x.mob || x.ma).length + '/' + r.buoc.length + (r.thieu.length ? '  thiếu: ' + r.thieu.join(' · ') : ''));
  }
  fs.writeFileSync(path.join(tu, 'kiem-tro-giup.json'), JSON.stringify(out));
  const n = Object.values(out.bai), c = n.filter(x => x.thieu.length).length;
  console.log(`bài ${n.length} · đủ ${n.length - c} · chờ ${c} · bước thử ${n.reduce((s, x) => s + x.buoc.length, 0)} (máy tính thấy ${n.reduce((s, x) => s + x.buoc.filter(y => y.desk).length, 0)}, điện thoại thấy ${n.reduce((s, x) => s + x.buoc.filter(y => y.mob).length, 0)})`);
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
