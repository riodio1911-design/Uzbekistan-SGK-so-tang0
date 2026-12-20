/* Thử khung bằng Playwright: node khung/_thu/chay.js <thư mục dist> <thư mục ảnh ra> [gv]
   Giả lập window.claude (sample/db/user/tts/dictation/downloads; room = null) để thử cả luồng giáo viên mà không cần claude.ai. */
const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const [dir, out, mode] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const MIME = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp'};
const srv = http.createServer((q, r) => { const p = path.join(dir, decodeURIComponent(q.url.split('?')[0].split('#')[0]).replace(/^\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'content-length': d.length}); r.end(d); }); });
const MOCK = (isT) => `(() => {
  const store = {}; const subs = {};
  const snap = (id, d) => ({exists: d !== undefined, id, data: () => JSON.parse(JSON.stringify(d))});
  const doc = p => ({get: async () => snap(p.split('/').pop(), store[p]), set: async d => { store[p] = JSON.parse(JSON.stringify(d)); (subs[p] || []).forEach(f => f(snap(p, store[p]))); },
    onSnapshot: (f) => { (subs[p] = subs[p] || []).push(f); f(snap(p, store[p])); return () => {}; }});
  const db = {doc, collection: c => ({get: async () => ({docs: Object.keys(store).filter(k => k.startsWith(c + '/') && k.split('/').length === 2).map(k => snap(k.split('/')[1], store[k]))})})};
  const sample = async (p, o = {}) => { const t = 'AI (giả lập): ' + p.slice(0, 60).replace(/\\s+/g, ' ') + '…'; o.onText && o.onText({text: t}); return {text: t}; };
  sample.json = async () => [];
  window.__store = store;
  window.claude = {use: async n => ({sample, db, user: {id: async () => 'u_test', me: async () => ({name: 'Thử'}), canEdit: async () => ${isT}}, tts: {speak: async () => {}, stop() {}}, dictation: null, downloads: {save: async () => {}}})[n] ?? null};
})();`;
process.on('unhandledRejection', e => { console.log('THẤT BẠI:', e.message.split('\n')[0]); console.log(errs.join('\n')); srv.close(); process.exit(1); });
const errs = [];
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch();
  const shot = async (pg, name) => { await pg.waitForTimeout(350); await pg.screenshot({path: path.join(out, name + '.png')}); };
  for (const [w, h, tag] of [[390, 844, 'm'], [1280, 800, 'd']]) {
    const ctx = await b.newContext({viewport: {width: w, height: h}});
    await ctx.addInitScript(MOCK(mode === 'gv'));
    const pg = await ctx.newPage();
    pg.on('console', m => { if (m.type() === 'error') errs.push(`[${tag}] ${m.text()}`); }); pg.on('pageerror', e => errs.push(`[${tag}] ${e.message}`));
    await pg.goto(base); await pg.waitForSelector('.home', {timeout: 15000}); await shot(pg, tag + '-1-home');
    await pg.click('.gi >> nth=' + (process.env.U || 3)); await pg.waitForSelector('.pbody .blk'); await shot(pg, tag + '-2-unit');
    // chọn một câu và đánh dấu vàng
    const ok = await pg.evaluate(() => { const el = [...document.querySelectorAll('.pbody:not(.sr) p.blk')].find(e => e.textContent.length > 80); if (!el) return false; const r = document.createRange(); const t = [...el.childNodes].find(n => n.nodeType === 3 && n.nodeValue.length > 30) || el.firstChild; r.setStart(t, 0); r.setEnd(t, Math.min(25, t.nodeValue.length)); getSelection().removeAllRanges(); getSelection().addRange(r); el.scrollIntoView({block: 'center'}); return true; });
    if (ok) { await pg.evaluate(() => { const el = getSelection().getRangeAt(0).startContainer.parentElement; el.dispatchEvent(new MouseEvent('mouseup', {bubbles: true})); }); await pg.waitForTimeout(150); await shot(pg, tag + '-3-pop'); const c = await pg.$('#pop .c[data-c="y"]'); if (c) await c.click(); }
    const nMarks = await pg.$$eval('mark.mk', x => x.length);
    // trang gốc
    await pg.click('[data-view="scan"]'); await pg.waitForTimeout(600); await shot(pg, tag + '-4-scan');
    // kéo chọn trên ảnh trang (dòng đầu của một khối có geo) rồi tô đỏ
    const pt = await pg.evaluate(() => { const ov = [...document.querySelectorAll('.ov')].find(o => (KH.B.geo[o.dataset.n]?.L || []).length > 3); if (!ov) return null; ov.scrollIntoView({block: 'center'}); const l = KH.B.geo[ov.dataset.n].L[2]; const r = ov.getBoundingClientRect(); return {x: r.left + (l[1] + l[3]) / 2000 * r.width, y: r.top + (l[2] + l[4]) / 2000 * r.height}; });
    if (pt) { await pg.mouse.move(pt.x, pt.y); await pg.mouse.down(); await pg.mouse.move(pt.x + 5, pt.y + 2); await pg.mouse.up(); await pg.waitForTimeout(150); await shot(pg, tag + '-4b-scanpop'); const c = await pg.$('#pop .c[data-c="r"]'); if (c) await c.click(); await pg.waitForTimeout(200); await shot(pg, tag + '-4c-scanmark'); }
    const nRects = await pg.$$eval('.ov i.r', x => x.length);
    await pg.click('[data-view="text"]');
    // bảng bên: trải nghiệm
    if (w < 1181) await pg.click('#bSide');
    await pg.click('#stabs [data-tab="path"]'); await shot(pg, tag + '-5-path');
    const card = await pg.$('#pane .card[data-path] b'); if (card) { await card.click(); await pg.waitForSelector('dialog[open]', {timeout: 4000}).catch(async () => { await shot(pg, tag + '-loi'); console.log('dlg?', await pg.evaluate(() => document.querySelector('#dT').textContent + '|' + document.activeElement.outerHTML.slice(0,120))); }); await shot(pg, tag + '-6-dlg'); await pg.click('#dX'); }
    await pg.click('#stabs [data-tab="nb"]'); await shot(pg, tag + '-7-nb');
    if (w < 1181) await pg.click('#bSide');
    // tìm kiếm
    if (w > 820) { await pg.fill('#q', process.env.Q || 'baxshi'); await pg.press('#q', 'Enter'); } else { await pg.click('#more'); await pg.fill('#q2', process.env.Q || 'baxshi'); await pg.press('#q2', 'Enter'); } await pg.waitForSelector('dialog[open]'); const nHit = await pg.$$eval('#dB [data-hit]', x => x.length); await shot(pg, tag + '-8-search'); await pg.click('#dX');
    let nSlides = 0;
    if (mode === 'gv') {
      await pg.evaluate(() => KH.go('cls')); await pg.waitForSelector('.stg'); await shot(pg, tag + '-9-cls');
      await pg.click('.mchip >> nth=2'); await pg.click('[data-save]');
      await pg.click('[data-ct="deck"]'); await pg.waitForSelector('.thumb'); nSlides = await pg.$$eval('.thumb', x => x.length); await shot(pg, tag + '-10-deck');
      await pg.click('.thumb >> nth=0'); await pg.waitForTimeout(400); await shot(pg, tag + '-11-pres');
      for (let i = 0; i < 8; i++) await pg.keyboard.press('ArrowRight'); await shot(pg, tag + '-12-pres');
      await pg.keyboard.press('Escape'); await pg.evaluate(() => document.querySelector('[data-pk="x"]')?.click());
    }
    console.log(tag, {marks: nMarks, scanRects: nRects, hits: nHit, slides: nSlides});
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log(errs.length ? 'LỖI:\n' + errs.join('\n') : 'không có lỗi console');
})();
