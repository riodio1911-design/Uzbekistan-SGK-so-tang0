// Thử phần N (Sửa chung làm lại). node thu-N.js [outdir]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '_anh')); fs.mkdirSync(OUT, { recursive: true });
const DIST = path.resolve(__dirname, '..', '..', 'dist');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MOCK = `(() => { const t='[AI giả lập] Nhận xét ngắn.'; window.__SAMPLE_IN=[]; const f=async(i,o)=>{ window.__SAMPLE_IN.push(typeof i==='string'?i:JSON.stringify(i)); try{o&&o.onText&&o.onText({text:t});}catch(e){} await new Promise(r=>setTimeout(r,150)); return {text:t}; }; f.json=async()=>({});
  window.claude={ use: async (n) => n==='sample'?f : n==='user'?{canEdit:async()=>!!window.__TEACH,id:async()=>'u1',name:async()=>'Thu'} : n==='downloads'?{save:async(o)=>{(window.__SAVED=window.__SAVED||[]).push(o.filename);}} : null }; })();`;
const R = {};
let port = 8840;
async function withBook(book, vp, fn, opts = {}) {
  const p0 = port++;
  const srv = spawn('python3', ['-m', 'http.server', String(p0)], { cwd: path.join(DIST, book), stdio: 'ignore' });
  await sleep(700);
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: vp[0], height: vp[1] } });
  await ctx.addInitScript(MOCK + (opts.teacher ? 'window.__TEACH=true;' : ''));
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load|404|ERR_/.test(m.text())) errs.push(m.text().slice(0, 160)); });
  const url = `http://localhost:${p0}/index.html`;
  await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.goto(url + '?x=1' + (opts.hash || '#p5')); await sleep(1600);
  await p.evaluate(() => document.querySelectorAll('.rb-bubble').forEach((b) => b.remove()));
  try { return await fn(p, url, errs); } catch (e) { R[book + '-EXC-' + vp[0]] = String(e.message).slice(0, 300); } finally { R[book + '-errs-' + vp[0]] = (R[book + '-errs-' + vp[0]] || []).concat(errs); await br.close(); srv.kill(); }
}
const shot = (p, id) => p.screenshot({ path: path.join(OUT, id + '.png') });
const W = (vp) => vp[0];

(async () => {
  const ONLY = process.env.BOOKS ? process.env.BOOKS.split(',') : null;
  const want = (b) => !ONLY || ONLY.includes(b);
  for (const vp of [[390, 844], [1280, 800]]) {
    if (want('tabiiy5'))
    // ---------- T5: L04 ngăn dịch + ghim nghe, A02 nghe cả trải trang, W04 bút, W06 xuất, M03/M04, R07 route ----------
    await withBook('tabiiy5', vp, async (p) => {
      const r = {};
      await p.evaluate(() => { window.__RT = []; T0.on('t0:route', (e) => window.__RT.push(e.detail)); location.hash = '#p11'; }); await sleep(900);
      r.pinLabels = await p.$$eval('.pm-pin.audio', (a) => a.map((b) => b.getAttribute('aria-label')).slice(0, 2));
      await p.click('.pm-bar [data-act=drawer]'); await sleep(500);
      r.drawer = await p.evaluate(() => { const s = document.querySelector('.pm-side'); return { clips: s.querySelectorAll('.pm-tri[data-clip]').length, noTr: /chưa có bản dịch/.test(s.innerText), txt: s.innerText.replace(/\s+/g, ' ').slice(0, 220) }; });
      await shot(p, 'N-T5-ngan-' + W(vp));
      await p.click('.pm-bar [data-act=drawer]'); await sleep(300);
      const ap = await p.$('.pm-pin.audio'); await ap.evaluate((b) => b.click()); await sleep(500);
      r.audioBub = await p.evaluate(() => { const b = document.querySelector('.pm-bub'); return b ? b.innerText.replace(/\s+/g, ' ').slice(0, 200) : null; });
      await shot(p, 'N-T5-ghimnghe-' + W(vp));
      await p.evaluate(() => { T0.media.stop(); document.querySelector('.pm-bub') && document.querySelector('.pm-bub .t0-btn.ghost').click(); });
      // nghe cả trang
      const la = await p.$('.pm-bar [data-act=listen]'); r.listenBtn = !!la;
      if (la) { await la.click(); await sleep(600); r.mini = await p.evaluate(() => ({ mini: !!document.querySelector('.t0-mini'), lab: (document.querySelector('.t0-mini-l') || {}).textContent, playing: document.querySelectorAll('.pm-pin.playing').length, pressed: document.querySelector('.pm-bar [data-act=listen]').getAttribute('aria-pressed') })); await shot(p, 'N-T5-nghetrang-' + W(vp)); }
      await p.click('.pm-bar [data-act=listen]').catch(() => {}); await sleep(300);
      r.miniGone = await p.evaluate(() => !document.querySelector('.t0-mini'));
      r.route = await p.evaluate(() => window.__RT.map((x) => x.page + ':' + x.lesson + '<-' + (x.from ? x.from.page : '-')).slice(-4));
      // bút trên trang vở
      await p.evaluate(() => { location.hash = '#wb-p3'; }); await sleep(900);
      const ib = await p.$('.pm-bar [data-act=ink]'); r.inkBtn = !!ib;
      if (ib) {
        await ib.click(); await sleep(300);
        await p.evaluate(() => document.querySelectorAll('.rb-bubble,.rb-dock').forEach((b) => b.remove()));
        const box = await (await p.$('.pm-page')).boundingBox();
        await p.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3); await p.mouse.down();
        for (let k = 1; k <= 8; k++) await p.mouse.move(box.x + box.width * (0.3 + k * 0.03), box.y + box.height * (0.3 + k * 0.01));
        await p.mouse.up(); await sleep(200);
        await p.click('.pm-inkt [aria-label*="Bút dạ"]').catch(() => {});
        await p.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5); await p.mouse.down(); await p.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.5); await p.mouse.up();
        r.ink = await p.evaluate(() => (T0.store.get('ink:wb:3', []) || []).map((s) => s.t + ':' + s.p.length));
        await shot(p, 'N-T5-but-' + W(vp));
        await p.click('.pm-bar [data-act=ink]'); await sleep(200);
        await p.reload(); await sleep(1500);
        r.inkAfterReload = await p.evaluate(() => !!document.querySelector('.pm-page .pm-ink'));
      }
      r.exportBtn = !!(await p.$('.pm-bar [data-act=export]'));
      // mô phỏng lab13 (tr.20): tiêu đề + hướng dẫn; hoạt động key11 (tr.11)
      await p.evaluate(() => { location.hash = '#p20'; }); await sleep(900);
      const sp = await p.$('.pm-pin[data-ref="lab13"]');
      if (sp) { await sp.evaluate((b) => b.click()); await sleep(1200); r.lab13 = await p.evaluate(() => { const m = document.querySelector('.t0-modal'); return { title: m.querySelector('h2').textContent, guide: !!m.querySelector('.pm-guide'), listen: !!m.querySelector('.pm-guide .t0-btn') }; }); await shot(p, 'N-T5-lab13-' + W(vp)); await p.evaluate(() => T0.ui.closeAll()); }
      await p.evaluate(() => { const pg = T0.book.pages.find((x) => (x.pins || []).some((q) => q.ref === 'key11')); location.hash = '#' + (pg.volume && pg.volume !== 'tb' ? pg.volume + '-' : '') + 'p' + pg.n; }); await sleep(900);
      const kp = await p.$('.pm-pin[data-ref="key11"]');
      if (kp) { await kp.evaluate((b) => b.click()); await sleep(800); r.key11 = await p.evaluate(() => { const m = document.querySelector('.t0-modal'); return { title: m.querySelector('h2').textContent, guide: !!m.querySelector('.pm-guide') }; }); await shot(p, 'N-T5-key11-' + W(vp)); await p.evaluate(() => T0.ui.closeAll()); }
      R['T5-' + W(vp)] = r;
    });
    if (want('adabiyot5'))
    // ---------- A5: L02 chạm dòng, B01 câu hỏi trên trang + AI, A01 nghe cả trang, B02 ngữ cảnh trong Bài học ----------
    await withBook('adabiyot5', vp, async (p) => {
      const r = {};
      await p.evaluate(() => T0.setMode('pin')); await sleep(600);
      await p.evaluate(() => { location.hash = '#p4'; }); await sleep(1200);
      const lns = await p.$$('.pm-ln');
      r.lines = lns.length;
      const ln = lns[Math.min(3, lns.length - 1)];
      if (ln) {
        const lnPage = await ln.evaluate((n) => n.closest('.pm-page').dataset.n);
        await ln.click(); await sleep(500);
        r.lineBub = await p.evaluate((lnPage) => { const b = document.querySelector('.pm-bub'); if (!b) return null; const pgB = b.closest('.pm-page').dataset.n; const pgL = lnPage; return { txt: b.innerText.replace(/\s+/g, ' ').slice(0, 200), langs: [...b.querySelectorAll('[lang]')].map((x) => x.lang), samePage: pgB === pgL }; }, lnPage);
        await shot(p, 'N-A5-chamdong-' + W(vp));
      }
      await p.evaluate(() => { T0.media.stop(); location.hash = '#p6'; }); await sleep(1200);
      const q = await p.$('.pm-ln[data-k^="u1.1.9/items/0"]');
      r.qLine = !!q;
      if (q) {
        await q.click(); await sleep(500);
        await p.fill('.pm-bub textarea', 'Oqilbek o‘zi xato qildi.');
        const ai = await p.$('.pm-bub .t0-btn.primary'); if (ai) { await ai.click(); await sleep(1500); }
        r.qAI = await p.evaluate(() => ({ saved: T0.answers.get('u1.1.9')['0'], prompts: window.__SAMPLE_IN.length, ctx: (window.__SAMPLE_IN.slice(-1)[0] || '').length, hasText: /Text before the question/.test(window.__SAMPLE_IN.slice(-1)[0] || '') }));
        await shot(p, 'N-A5-cauhoi-' + W(vp));
        await p.evaluate(() => T0.ui.closeAll());
      }
      const la = await p.$('.pm-bar [data-act=listen]'); r.listenBtn = !!la;
      if (la) { await la.click(); await sleep(700); r.mini = await p.evaluate(() => ({ mini: !!document.querySelector('.t0-mini'), lab: (document.querySelector('.t0-mini-l') || {}).textContent, playingLines: document.querySelectorAll('.pm-ln.playing').length })); await shot(p, 'N-A5-nghetrang-' + W(vp)); await p.evaluate(() => T0.media.currentQueue() && T0.media.currentQueue().stop()); }
      // Bài học: nhận xét AI có văn bản tác phẩm
      await p.evaluate(() => T0.setMode('lesson', { target: { lesson: 'u1.1' } })); await sleep(1200);
      r.lessonHash = await p.evaluate(() => location.hash);
      const ta = await p.$('.t0l-main [data-ex="u1.1.9"] textarea');
      if (ta) { await ta.fill('Em nghĩ khác.'); const hb = await p.$('.t0l-main [data-ex="u1.1.9"] .t0-ex-foot .t0-btn.ghost'); if (hb) { await hb.click(); await sleep(1500); } r.B02 = await p.evaluate(() => { const s = window.__SAMPLE_IN.slice(-1)[0] || ''; return { len: s.length, hasText: /Text before the question/.test(s) }; }); await p.evaluate(() => T0.ui.closeAll()); }
      R['A5-' + W(vp)] = r;
    });
    if (want('matematika5'))
    // ---------- M5: W02 tự chấm ô vở, W04 về SGK, W05 #w5 ----------
    await withBook('matematika5', vp, async (p) => {
      const r = {};
      await p.evaluate(() => T0.setMode('pin')); await sleep(500);
      await p.evaluate(() => { location.hash = '#w5'; }); await sleep(300);
      await p.goto(p.url().replace(/#.*$/, '') + '#w5'); await p.reload(); await sleep(1500);
      r.w5 = await p.evaluate(() => T0.pageNav && T0.pageNav.context());
      await p.evaluate(() => T0.pageNav.go(5, 'wb')); await sleep(900);
      r.backTb = !!(await p.$('.pm-bar .pm-backtb'));
      const inp = await p.$('.pm-fl input.pm-f');
      if (inp) {
        await inp.click(); await p.keyboard.type('999'); await p.keyboard.press('Enter'); await sleep(300);
        r.W02 = await p.evaluate(() => { const a = [...document.querySelectorAll('.pm-fl input.pm-f')]; return { first: a[0].className, focusNext: document.activeElement === a[1] }; });
        await shot(p, 'N-M5-o-1280');
      }
      const prox = await p.$('.pm-fl button.pm-f');
      if (prox) {
        await prox.click(); await sleep(300); await p.keyboard.type('12'); await p.keyboard.press('Enter'); await sleep(500);
        r.W02s = await p.evaluate(() => ({ modal: !!document.querySelector('.pm-ed'), first: document.querySelector('.pm-fl button.pm-f').className, label: (document.querySelector('.pm-ed label') || {}).textContent }));
        await p.keyboard.type('7'); await sleep(100);
        r.W02s.secondVal = await p.evaluate(() => (document.querySelector('.pm-ed input') || {}).value);
        await shot(p, 'N-M5-o-390');
        await p.evaluate(() => T0.ui.closeAll());
      }
      const bt = await p.$('.pm-bar .pm-backtb'); if (bt) { await bt.click(); await sleep(600); r.afterBack = await p.evaluate(() => T0.pageNav.context().volume); }
      R['M5-' + W(vp)] = r;
    });
    if (want('biologiya5'))
    // ---------- B5: L01 song ngữ, G07 #l5, B07 ✓, A03 thuật ngữ ----------
    await withBook('biologiya5', vp, async (p) => {
      const r = {};
      r.mode = await p.evaluate(() => T0.currentMode());
      r.l5 = await p.evaluate(() => [T0.currentMode(), location.hash, (document.querySelector('.t0l-head h1') || {}).textContent]);
      r.orig = await p.evaluate(() => document.querySelectorAll('.t0l-main .t0b-orig').length);
      await shot(p, 'N-B5-l5-' + W(vp));
      await p.evaluate(() => { const sel = document.querySelector('[data-a=sel]'); const k = [...sel.options].findIndex((o) => /4/.test(o.textContent)); });
      const gl = await p.$('[data-a=gloss]'); r.glossBtn = !!gl;
      if (gl) { await gl.click(); await sleep(400); r.gloss = await p.evaluate(() => document.querySelectorAll('.t0l-gll dt').length); await p.fill('.t0l-glq', 'hujayra'); await sleep(200); r.glossF = await p.evaluate(() => document.querySelectorAll('.t0l-gll dt').length); await shot(p, 'N-B5-thuatngu-' + W(vp)); await p.evaluate(() => T0.ui.closeAll()); }
      r.B07 = await p.evaluate(async () => {
        const l = T0.book.lessons.find((x) => x.id === 'l5');
        const ids = new Set(); (l.blocks || []).forEach((b) => (b.exercise_refs || []).forEach((i) => ids.add(i))); T0.book.exercises.forEach((e) => { if (e.lesson === 'l5' && (!e.placement || e.placement.includes('lesson'))) ids.add(e.id); });
        [...ids].forEach((i) => { T0.store.set('res:' + i, { ok: true, score: 1, t: Date.now() }); T0.emit('t0:exresult', { id: i, ok: true }); });
        await new Promise((r) => setTimeout(r, 100));
        const sel = document.querySelector('[data-a=sel]'); return sel.options[sel.selectedIndex].textContent.slice(0, 40);
      });
      R['B5-' + W(vp)] = r;
    }, { hash: '#l5' });
  }
  // GV: nút ✎ trong Bài học B5, sửa khối và ẩn
  if (want('biologiya5')) await withBook('biologiya5', [1280, 800], async (p) => {
    await sleep(500);
    const r = {};
    r.editBtns = await p.evaluate(() => [...document.querySelectorAll('.t0l-main .t0b-edit')].filter((b) => !b.hidden).length);
    const b0 = await p.$('.t0l-main .t0b-edit:not([hidden])');
    if (b0) {
      const bid = await b0.getAttribute('data-edit');
      await b0.click(); await sleep(400);
      await shot(p, 'N-B5-gvsua-1280');
      await p.click('#t0c-hid'); await p.click('.t0c-edit .t0-btn.primary'); await sleep(800);
      r.hiddenForTeacher = await p.evaluate((bid) => { const s = document.querySelector('[data-block="' + bid + '"]'); return s ? [s.hidden, s.classList.contains('t0b-hidden')] : null; }, bid);
    }
    R['B5-gv'] = r;
  }, { teacher: true, hash: '#l5' });
  fs.writeFileSync(path.join(OUT, 'thu-N' + (ONLY ? '-' + ONLY.join('_') : '') + '.json'), JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
