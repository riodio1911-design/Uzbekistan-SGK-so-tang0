// Thử phần L (Sửa chung làm lại). node thu-L.js [outdir]  – cần dist/<cuốn> đã dựng.
// Tự mở http.server (KHÔNG hỗ trợ Range – đúng tình huống lỗi T5 L06) cho từng cuốn; mp3 thử sinh bằng ffmpeg.
const { chromium } = require('playwright');
const { spawn, execSync } = require('child_process');
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '_anh')); fs.mkdirSync(OUT, { recursive: true });
const DIST = path.resolve(__dirname, '..', '..', 'dist');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MOCK = `(() => { const t='[AI giả lập] Nhận xét ngắn.'; window.__SAMPLE_IN=[]; const f=async(i,o)=>{ window.__SAMPLE_IN.push(typeof i==='string'?i:JSON.stringify(i)); try{o&&o.onText&&o.onText({text:t});}catch(e){} await new Promise(r=>setTimeout(r,150)); return {text:t}; }; f.json=async()=>({});
  window.__SAVED=[]; window.claude={ use: async (n) => n==='sample'?f : n==='user'?{canEdit:async()=>!!window.__TEACH,id:async()=>'u1',name:async()=>'Thu'} : n==='downloads'?{save:async(o)=>{window.__SAVED.push(o.filename);}} : null }; })();`;
const R = {};
let port = 8810;
async function withBook(book, vp, fn, opts = {}) {
  const p0 = port++;
  const srv = spawn('python3', ['-m', 'http.server', String(p0)], { cwd: path.join(DIST, book), stdio: 'ignore' });
  await sleep(700);
  const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await br.newContext({ viewport: { width: vp[0], height: vp[1] }, acceptDownloads: true });
  await ctx.addInitScript(MOCK + (opts.teacher ? 'window.__TEACH=true;' : ''));
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load|404|ERR_/.test(m.text())) errs.push(m.text().slice(0, 160)); });
  const url = `http://localhost:${p0}/index.html`;
  await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.goto(url + (opts.hash || '#p5')); await sleep(1500);
  await p.evaluate(() => document.querySelectorAll('.rb-bubble').forEach((b) => b.remove()));
  try { return await fn(p, url, errs); } finally { R[book + '-errs-' + vp[0]] = (R[book + '-errs-' + vp[0]] || []).concat(errs); await br.close(); srv.kill(); }
}
const shot = (p, id) => p.screenshot({ path: path.join(OUT, id + '.png') });

(async () => {
  // --- T5 L06: lần chạm đầu tua đúng 27,34 s (mp3 thử 60 s đặt vào mau/tabiiy5/audio2/ch1-vi.mp3) ---
  const mp3 = path.join(DIST, 'tabiiy5', 'mau', 'tabiiy5', 'audio2', 'ch1-vi.mp3');
  if (!fs.existsSync(mp3)) { fs.mkdirSync(path.dirname(mp3), { recursive: true }); execSync(`ffmpeg -loglevel error -f lavfi -i "sine=frequency=440:duration=60" -b:a 64k -y "${mp3}"`); }
  // đo trực tiếp bằng cách bọc Audio trước khi core tạo
  await withBook('tabiiy5', [390, 844], async (p, url) => {
    await p.addInitScript(() => { const A = window.Audio; window.__AU = []; window.Audio = function (...x) { const a = new A(...x); window.__AU.push(a); return a; }; window.Audio.prototype = A.prototype; });
    await p.goto(url.replace('index.html', 'index.html?a=1') + '#p11'); await sleep(1500);
    R.L06 = await p.evaluate(async () => {
      T0.setLang('vi');
      T0.media.play('l11-b0', { lang: 'vi' });
      const au = window.__AU[0]; const seen = [];
      for (let k = 0; k < 10; k++) { await new Promise((r) => setTimeout(r, 300)); seen.push([+au.currentTime.toFixed(2), au.muted, au.paused]); }
      T0.media.stop();
      return seen;
    });
    // nghe cả trang + trình phát mini (API L)
    R.queue = await p.evaluate(async () => {
      const q = T0.media.queue([{ text: 'Bir.', label: 'Câu 1' }, { text: 'Ikki.', label: 'Câu 2' }, { text: 'Uch.', label: 'Câu 3' }], {});
      T0.ui.miniPlayer(q, { title: 'Nghe cả trang' }); q.play();
      await new Promise((r) => setTimeout(r, 300));
      const r1 = { mini: !!document.querySelector('.t0-mini'), lab: document.querySelector('.t0-mini-l').textContent, rate: !!document.querySelector('.t0-mini .t0-sc-rate') };
      q.next(); await new Promise((r) => setTimeout(r, 100)); r1.after = document.querySelector('.t0-mini-l').textContent;
      return r1;
    });
    await shot(p, 'L-T5-mini-390');
    await p.evaluate(() => T0.media.currentQueue() && T0.media.currentQueue().stop());
    R.queueGone = await p.evaluate(() => !document.querySelector('.t0-mini'));
    // L07: legacy_embed song ngữ + M05 nhãn
    R.L07 = await p.evaluate(async () => {
      T0.setLang('vi'); T0.setDual(true);
      const box = document.createElement('div'); T0.ui.modal(box, { title: 'lab13', wide: true });
      T0.renderSim(box, 'lab13');
      await new Promise((r) => setTimeout(r, 1500));
      const fr = box.querySelector('iframe'); const m = fr && /"text":"(\w+)"/.exec(fr.srcdoc);
      return { text: m && m[1], flagHidden: box.querySelector('.t0lg-flag') ? box.querySelector('.t0lg-flag').hidden : null };
    });
    await sleep(800); await shot(p, 'L-T5-legacy-vi-390');
    await p.evaluate(() => T0.ui.closeAll());
    // W06: xuất bài làm
    R.W06 = await p.evaluate(async () => {
      const ex = T0.book.exercises.find((e) => e.kind === 'ex.short_answer' || e.kind === 'ex.open_response');
      T0.answers.set(ex.id, '0', 'thử xuất', { src: 'test' });
      const r = await T0.classroom.exportWork();
      return { r, saved: window.__SAVED };
    });
  });
  // --- B5 V01 + L06 tốc độ/nguồn giọng ---
  for (const vp of [[390, 844], [1280, 800]]) await withBook('biologiya5', vp, async (p) => {
    await p.evaluate(() => { const box = document.createElement('div'); T0.ui.modal(box, { title: 'video', wide: true }); T0.renderSim(box, { kind: 'sim.scene_player', params: { video: T0.book.videos[0].id } }); });
    await sleep(1200);
    const r = await p.evaluate(() => { const m = document.querySelector('.t0-modal'); return { cc: !!m.querySelector('.sp-cc'), fs: !!m.querySelector('.sp-fs'), time: (m.querySelector('.sp-time') || {}).textContent, rate: !!m.querySelector('.t0-sc-rate'), src: (m.querySelector('.t0-sc-src') || {}).title, ov: m.scrollWidth - m.clientWidth, bodyOv: (m.querySelector('.t0-modal-b').scrollHeight - m.querySelector('.t0-modal-b').clientHeight) }; });
    await shot(p, 'L-B5-video-' + vp[0]);
    await p.click('.sp-cc'); await sleep(200);
    r.ccOff = await p.evaluate(() => getComputedStyle(document.querySelector('.sp-nar')).display);
    await p.selectOption('.sp-ctl2 .t0-sc-rate', '1.5'); await sleep(200);
    r.rate15 = await p.evaluate(() => [T0.media.rate, document.querySelector('.sp-time').textContent]);
    await p.click('.sp-ctl2 .t0-sc-src'); r.vsrc = await p.evaluate(() => T0.media.voiceSource);
    await p.selectOption('.sp-ctl2 .t0-sc-rate', '1'); await p.click('.sp-ctl2 .t0-sc-src'); await p.click('.sp-cc');
    R['V01-' + vp[0]] = r;
  });
  // --- A5 B12 tự lưu + T01 sửa của GV ---
  await withBook('adabiyot5', [390, 844], async (p, url) => {
    await p.evaluate(() => T0.openExercise('u1.1.9'));
    await sleep(500);
    await p.fill('.t0-modal textarea', 'Em nghĩ Oqilbek đúng.'); await sleep(1200);
    R.B12mark = await p.evaluate(() => (document.querySelector('.t0-ex-as') || {}).textContent);
    await p.reload(); await sleep(1500);
    await p.evaluate(() => T0.openExercise('u1.1.9')); await sleep(500);
    R.B12 = await p.evaluate(() => document.querySelector('.t0-modal textarea').value);
    await shot(p, 'L-A5-autosave-390');
  });
  await withBook('adabiyot5', [1280, 800], async (p, url) => {
    await sleep(500);
    await p.evaluate(() => T0.openExercise('u1.1.9')); await sleep(500);
    R.T01btn = await p.evaluate(() => { const b = document.querySelector('.t0-modal .t0-ex-edit'); return b ? !b.hidden : null; });
    await p.click('.t0-modal .t0-ex-edit'); await sleep(400);
    await shot(p, 'L-A5-editor-1280');
    R.T01fields = await p.evaluate(() => [...document.querySelectorAll('.t0c-edit [data-path]')].map((x) => x.dataset.path));
    await p.evaluate(() => { const i = document.querySelector('.t0c-edit [data-path="items.0.prompt.' + T0.lang + '"]'); i.value = 'Câu hỏi đã sửa bởi GV'; });
    await p.click('.t0c-edit .t0-btn.primary'); await sleep(700);
    R.T01 = await p.evaluate(() => [T0.t(T0.find('exercise', 'u1.1.9').items[0].prompt), JSON.stringify(T0.classroom.edits()).slice(0, 160)]);
    await p.evaluate(() => T0.ui.closeAll());
    await p.evaluate(() => T0.classroom.editBlock('u1.1.9')); await sleep(300);
    await p.click('#t0c-hid'); await p.click('.t0c-edit .t0-btn.primary'); await sleep(600);
    R.T01hid = await p.evaluate(() => !!T0.find('exercise', 'u1.1.9')._hidden);
  }, { teacher: true });
  // học sinh thấy bản sửa (lưu cục bộ cùng trình duyệt không dùng chung – thử qua db giả lập ở bộ thử N)
  // --- I5 D01 tự chạy + T01 nút thay video ---
  for (const teacher of [false, true]) await withBook('informatika5', [390, 844], async (p) => {
    const pin = await p.evaluate(() => { location.hash = '#p8'; }); await sleep(900);
    const b = await p.$('.pm-pin.demo,.pm-pin.simulation');
    if (b) await b.evaluate((x) => x.click());
    await sleep(2500);
    R['D01-' + teacher] = await p.evaluate(() => { const m = document.querySelector('.t0-modal'); if (!m) return null; return { pl: (m.querySelector('.sd-ctl .primary') || {}).textContent, cap: (m.querySelector('.sd-cap') || {}).innerText, repl: !!m.querySelector('.sd-vm [data-vm=edit]') }; });
    await shot(p, 'L-I5-demo-' + (teacher ? 'gv' : 'hs') + '-390');
  }, { teacher });
  fs.writeFileSync(path.join(OUT, 'thu-L.json'), JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
