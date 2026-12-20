// Thử phần R (Sửa chung làm lại). node thu-R.js [outdir]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '_anh')); fs.mkdirSync(OUT, { recursive: true });
const DIST = path.resolve(__dirname, '..', '..', 'dist');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MOCK = `(() => { const t='[AI giả lập]'; const f=async(i,o)=>({text:t}); f.json=async()=>({});
  window.claude={ use: async (n) => n==='sample'?f : n==='user'?{canEdit:async()=>false,id:async()=>'u1',name:async()=>'Thu'} : null }; })();`;
const R = {};
let port = 8870;
async function withBook(book, vp, fn, pre) {
  const p0 = port++;
  const srv = spawn('python3', ['-m', 'http.server', String(p0)], { cwd: path.join(DIST, book), stdio: 'ignore' });
  await sleep(700);
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: vp[0], height: vp[1] } });
  await ctx.addInitScript(MOCK);
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const url = `http://localhost:${p0}/index.html`;
  await p.goto(url); await p.evaluate(pre || (() => localStorage.clear())); await p.goto(url + '?x=1#p8'); await sleep(2600);
  try { return await fn(p, url); } catch (e) { R[book + '-EXC'] = String(e.message).slice(0, 300); } finally { R[book + '-errs-' + vp[0]] = errs; await br.close(); srv.kill(); }
}
(async () => {
  // R07: sang bài mới trong chế độ trang -> bong bóng Robo nêu tên bài
  await withBook('tabiiy5', [390, 844], async (p) => {
    await p.evaluate(() => { T0.setMode('pin'); document.querySelectorAll('.rb-bubble').forEach((b) => b.remove()); }); await sleep(1500);
    await p.evaluate(() => document.querySelectorAll('.rb-bubble').forEach((b) => b.remove()));
    await p.evaluate(() => { location.hash = '#p11'; }); await sleep(2200);
    R.R07 = await p.evaluate(() => { const b = document.querySelector('.rb-bubble'); return b ? b.innerText.replace(/\s+/g, ' ').slice(0, 160) : null; });
    await p.screenshot({ path: path.join(OUT, 'R-T5-bongbong-390.png') });
  });
  // R08: nhập khóa cũ robo:tasks
  await withBook('tabiiy5', [390, 844], async (p) => {
    R.R08 = await p.evaluate(() => (T0.store.get('robo:tasks', []) || []).map((x) => x.text));
  }, () => { localStorage.clear(); localStorage.setItem('robo:tasks', JSON.stringify([{ t: 'Làm bài 5 trang 12', due: null, done: false }])); });
  // R05/R06/R12: số thẻ Hướng dẫn mỗi cuốn
  for (const b of ['kimyo8', 'fizika8', 'matematika5', 'informatika5', 'adabiyot5', 'biologiya5', 'tabiiy5']) {
    await withBook(b, [1280, 800], async (p) => {
      await p.evaluate(() => { document.querySelectorAll('.rb-bubble').forEach((x) => x.remove()); T0.robo.open('help'); }); await sleep(500);
      R['help-' + b] = await p.evaluate(() => [...document.querySelectorAll('.rb-panel .rb-card h4')].map((h) => h.textContent));
      if (b === 'matematika5' || b === 'tabiiy5') await p.screenshot({ path: path.join(OUT, 'R-help-' + b + '-1280.png') });
    });
  }
  // R09: lối tắt Đố nhanh trong Bài học
  await withBook('biologiya5', [1280, 800], async (p) => {
    await p.evaluate(() => T0.setMode('lesson', { target: { lesson: 'l1' } })); await sleep(900);
    const q = await p.$('[data-a=quiz]'); R.R09btn = !!q;
    if (q) { await q.click(); await sleep(700); R.R09 = await p.evaluate(() => ({ panel: !!document.querySelector('.rb-panel'), quiz: document.querySelectorAll('.rb-panel [data-qid],.rb-panel .rb-quiz,.rb-panel .rb-opt').length })); await p.screenshot({ path: path.join(OUT, 'R-B5-donhanh-1280.png') }); }
  });
  fs.writeFileSync(path.join(OUT, 'thu-R.json'), JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
})();
