// Bộ thử hồi quy chung (Sửa chung làm lại, 20/12/2026). Chạy cùng kịch bản trên bất kỳ cuốn nào trong dist/.
//   node hoi-quy.js <book> <outdir> [port]
// Tự mở http.server ở dist/<book>, chụp 390×844 và 1280×800, ghi <outdir>/<book>/do.json + ảnh <id>-<w>.png.
// AI và user giả lập (sample trả câu cố định), thiết lập mặc định (không ?lang=).
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const BOOK = process.argv[2], OUTD = path.resolve(process.argv[3] || 'out'), PORT = +(process.argv[4] || 8790);
const DIST = path.resolve(__dirname, '..', '..', 'dist', BOOK);
const OUT = path.join(OUTD, BOOK); fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MOCK = `(() => { const t='[AI giả lập] Gợi ý ngắn.'; const fake = async (i,o)=>{ try{o&&o.onText&&o.onText({text:t});}catch(e){} await new Promise(r=>setTimeout(r,200)); return {text:t}; }; fake.json = async()=>({});
  window.__SAMPLE_IN=[]; const rec = async (i,o)=>{ window.__SAMPLE_IN.push(typeof i==='string'?i:JSON.stringify(i)); return fake(i,o); }; rec.json=fake.json;
  window.claude = { use: async (n) => n==='sample' ? rec : n==='user' ? { canEdit: async()=>!!window.__TEACH, id: async()=>'u1', name: async()=>'Thu' } : null }; })();`;

async function main() {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: DIST, stdio: 'ignore' });
  await sleep(800);
  const URL = `http://localhost:${PORT}/index.html`;
  const br = await chromium.launch();
  const res = {};
  for (const [w, h] of [[390, 844], [1280, 800]]) {
    const ctx = await br.newContext({ viewport: { width: w, height: h } });
    await ctx.addInitScript(MOCK);
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_|404/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    const R = (res[w] = {});
    const shot = (id) => p.screenshot({ path: path.join(OUT, `${id}-${w}.png`) });
    const ev = (f, a) => p.evaluate(f, a).catch((e) => 'ERR ' + e.message.slice(0, 120));
    const closeM = async () => { await ev(() => window.T0 && T0.ui.closeAll()); await sleep(200); };
    // S1 mở mặc định
    await p.goto(URL, { waitUntil: 'load' }); await ev(() => localStorage.clear()); await p.goto(URL + '#p5', { waitUntil: 'load' });
    await sleep(1800);
    await ev(() => document.querySelectorAll('.rb-bubble').forEach((b) => b.remove()));
    R.s1 = await ev(() => ({ mode: T0.currentMode(), lang: T0.lang, lang2: T0.lang2, top: (document.querySelector('.t0-top') || document.body).innerText.replace(/\s+/g, ' ').slice(0, 160),
      pins: document.querySelectorAll('.pm-pin').length, tr: document.querySelectorAll('.pm-tr').length, robo: document.querySelectorAll('.rb-btn').length,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, bar: [...document.querySelectorAll('.pm-bar button')].map((b) => b.getAttribute('aria-label') || b.textContent).join('|').slice(0, 400) }));
    await shot('s1-mo');
    // S2 ngăn dịch
    const pgTr = await ev(() => { const pg = T0.book.pages.find((x) => (x.tr || []).length > 2 && x.n > 4); return pg ? pg.n : 5; });
    await ev((n) => { location.hash = '#p' + n; }, pgTr); await sleep(700);
    const dr = await p.$('.pm-bar [data-act=drawer]');
    if (dr) { await dr.click(); await sleep(500); }
    R.s2 = await ev(() => { const s = document.querySelector('.pm-side'); return s && !s.hidden ? { p: s.querySelectorAll('p').length, btn: s.querySelectorAll('button').length, txt: s.innerText.replace(/\s+/g, ' ').slice(0, 200) } : null; });
    await shot('s2-ngan');
    if (dr) { await p.click('.pm-bar [data-act=drawer]').catch(() => {}); await sleep(300); }
    // S3 chạm vùng chữ
    const tr = (await p.$$('.pm-tr'))[2] || (await p.$$('.pm-tr'))[0];
    if (tr) { await tr.click().catch(() => {}); await sleep(400); }
    R.s3 = await ev(() => { const b = document.querySelector('.pm-bub'); return b ? b.innerText.replace(/\s+/g, ' ').slice(0, 200) : null; });
    await shot('s3-cham');
    // S4 ghim video, S5 ghim bài tập, S6 ghim hình/mô phỏng
    for (const [id, kinds] of [['s4-video', ['video', 'story']], ['s5-baitap', ['exercise', 'quiz', 'question']], ['s6-hinh', ['figure', 'simulation', 'demo', 'activity']]]) {
      await closeM();
      const n = await ev((ks) => { const pg = T0.book.pages.find((x) => (x.pins || []).some((q) => ks.includes(q.kind))); return pg ? pg.n : null; }, kinds);
      if (n == null) { R[id] = null; continue; }
      await ev((n) => { location.hash = '#p' + n; }, n); await sleep(700);
      const pin = await p.$(kinds.map((k) => `.pm-pin.${k}:not(.missing)`).join(','));
      if (!pin) { R[id] = { page: n, pin: false }; continue; }
      await pin.evaluate((b) => b.click()); await sleep(1500);
      R[id] = await ev(() => { const m = document.querySelector('.t0-modal'); return m ? { page: location.hash, title: m.querySelector('h2').textContent.slice(0, 80), svg: m.querySelectorAll('svg').length, btn: m.querySelectorAll('button').length, uns: m.querySelectorAll('.t0-unsupported').length, txt: m.innerText.replace(/\s+/g, ' ').slice(0, 200), ov: m.scrollWidth - m.clientWidth } : { page: location.hash, modal: false }; });
      await shot(id);
    }
    await closeM();
    // S7 Robo
    const rb = await p.$('.rb-btn');
    if (rb) { await rb.click().catch(() => {}); await sleep(600); }
    R.s7 = await ev(() => ({ panel: !!document.querySelector('.rb-panel:not([hidden])'), tabs: document.querySelectorAll('.rb-tabs button').length, chips: document.querySelectorAll('.rb-chip').length }));
    await shot('s7-robo');
    if (rb) { await p.click('.rb-btn').catch(() => {}); await sleep(300); }
    // S8 ngôn ngữ
    R.s8 = await ev(() => [...document.querySelectorAll('#t0-lang option')].map((o) => o.value));
    // S9 chế độ khác
    const modes = await ev(() => T0.availableModes());
    R.s9 = {};
    for (const m of Array.isArray(modes) ? modes : []) {
      await ev((m) => T0.setMode(m), m); await sleep(900);
      R.s9[m] = await ev(() => ({ txt: T0.root.innerText.replace(/\s+/g, ' ').length, uns: T0.root.querySelectorAll('.t0-unsupported').length, ov: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
      await shot('s9-' + m);
    }
    await ev(() => T0.setMode('pin'));
    R.errs = errs;
    await ctx.close();
  }
  await br.close(); srv.kill();
  fs.writeFileSync(path.join(OUT, 'do.json'), JSON.stringify(res, null, 1));
  console.log(BOOK, JSON.stringify(res).length, 'errs', res[390].errs.length, res[1280].errs.length);
}
main().catch((e) => { console.error(e); process.exit(1); });
