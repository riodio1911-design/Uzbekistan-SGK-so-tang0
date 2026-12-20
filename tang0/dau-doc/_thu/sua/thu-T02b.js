// Thử A5 T02b (Sửa chung, 21/12/2026): ghim GV thêm vào trang từ db quiz/ dạng bản cũ.
// node thu-T02b.js [outdir]  – cần dist/adabiyot5 đã dựng. db giả lập có đúng 2 tài liệu quiz/ như bản cũ (đọc 21/12)
// + 3 tài liệu kiểm biên (URL không an toàn, đã xoá, ghi đè khối không có pg). Chạy ở 390×844 và 1280×800.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '_anh')); fs.mkdirSync(OUT, { recursive: true });
const DIST = path.resolve(__dirname, '..', '..', 'dist');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SEED = {
  lmwytdzu2: { kind: 'link', pg: 5, title: 'Xem truyện tranh', url: 'https://youtu.be/sMJQBjo07-Q', v: 1795774012350, work: 'u1.1.3', y: 8 },
  lmwytl4aa: { kind: 'link', pg: 16, title: 'Xem video phần 1', url: 'https://youtu.be/kKOAQNegIgY', v: 1795774202691, work: '', y: 8 },
};
const EXTRA = {
  lbad: { kind: 'link', pg: 16, title: 'Xấu', url: 'javascript:alert(1)', y: 40 },
  lgone: { deleted: true },
  'u1.1.4': { qs: [], hidden: true, v: 1 },
};
// db giả lập: collection(name).onSnapshot / doc(path).get/set/delete; ghi lại mọi lần ghi
const MOCK = (seed) => `(() => {
  const C = {}; const subs = {}; window.__W = [];
  const put = (coll, id, d) => { (C[coll] = C[coll] || {})[id] = d; };
  Object.entries(${JSON.stringify(seed)}).forEach(([id, d]) => put('quiz', id, d));
  const snap = (coll) => ({ docs: Object.entries(C[coll] || {}).map(([id, d]) => ({ id, data: () => JSON.parse(JSON.stringify(d)), exists: true })) });
  const fire = (coll) => (subs[coll] || []).forEach((f) => setTimeout(() => f(snap(coll)), 0));
  const db = {
    collection: (coll) => ({ onSnapshot: (f) => { (subs[coll] = subs[coll] || []).push(f); setTimeout(() => f(snap(coll)), 50); return () => {}; }, get: async () => snap(coll), where: () => ({ get: async () => snap(coll) }) }),
    doc: (p) => { const i = p.lastIndexOf('/'); const coll = p.slice(0, i), id = p.slice(i + 1); return {
      get: async () => ({ exists: !!(C[coll] || {})[id], data: () => (C[coll] || {})[id] }),
      set: async (d) => { window.__W.push({ op: 'set', p, d: JSON.parse(JSON.stringify(d)) }); put(coll, id, d); fire(coll); },
      delete: async () => { window.__W.push({ op: 'delete', p }); delete (C[coll] || {})[id]; fire(coll); } }; },
  };
  window.claude = { use: async (n) => n === 'db' ? db : n === 'user' ? { canEdit: async () => !!window.__TEACH, id: async () => 'u1', name: async () => 'GV' } : n === 'sample' ? Object.assign(async () => ({ text: 'x' }), { json: async () => ({}) }) : null };
})();`;
const R = {}; let port = 8990; let pass = 0, fail = 0;
const ok = (k, cond, info) => { R[k] = { ok: !!cond, info }; if (cond) pass++; else { fail++; console.log('HỎNG', k, JSON.stringify(info)); } };
async function open(w, teach, seed, hash, fn) {
  const p0 = port++; const srv = spawn('python3', ['-m', 'http.server', String(p0)], { cwd: path.join(DIST, 'adabiyot5'), stdio: 'ignore' }); await sleep(700);
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: w, height: w > 500 ? 800 : 844 } });
  await ctx.addInitScript(MOCK(seed) + (teach ? 'window.__TEACH=true;' : ''));
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load|404|ERR_/.test(m.text())) errs.push(m.text().slice(0, 160)); });
  const u = `http://localhost:${p0}/index.html`; await p.goto(u); await p.evaluate(() => localStorage.clear()); await p.goto(u + hash); await sleep(1800);
  await p.evaluate(() => document.querySelectorAll('.rb-bubble').forEach((b) => b.remove()));
  try { return await fn(p, errs); } finally { R['errs-' + w + (teach ? '-gv' : '')] = errs; await br.close(); srv.kill(); }
}
const pinInfo = (p, id) => p.evaluate((id) => {
  const b = document.querySelector(`.pm-add[data-add="${id}"]`); if (!b) return null;
  const pg = b.closest('.pm-page'), r = b.getBoundingClientRect(), q = pg.getBoundingClientRect();
  return { page: +pg.dataset.n, top: b.style.top, inside: r.left >= q.left - 2 && r.right <= q.right + 2 && r.top >= q.top && r.bottom <= q.bottom, label: b.getAttribute('aria-label'), w: r.width };
}, id);

(async () => {
  for (const w of [390, 1280]) {
    // --- học sinh: 2 liên kết cũ hiện đúng trang/y, mở an toàn ---
    await open(w, false, Object.assign({}, SEED, EXTRA), '#p5', async (p, errs) => {
      const a = await pinInfo(p, 'lmwytdzu2');
      ok(`${w}-tr5-ghim`, a && a.page === 5 && a.top === '8%' && a.inside && /Xem truyện tranh/.test(a.label), a);
      ok(`${w}-tr5-chi1`, await p.evaluate(() => document.querySelectorAll('.pm-page[data-n="5"] .pm-add').length === 1), null);
      await p.click('.pm-add[data-add="lmwytdzu2"]'); await sleep(400);
      const bub = await p.evaluate(() => { const b = document.querySelector('.pm-bub'); const a = b && b.querySelector('a[data-open]'); return b && { text: b.innerText.replace(/\s+/g, ' '), href: a && a.href, target: a && a.target, rel: a && a.rel, edit: /Sửa|Xoá|Tahrir|O‘chir/.test(b.innerText) }; });
      ok(`${w}-tr5-mo`, bub && bub.href === 'https://youtu.be/sMJQBjo07-Q' && bub.target === '_blank' && /noopener/.test(bub.rel) && !bub.edit, bub);
      await p.screenshot({ path: path.join(OUT, `T02b-tr5-${w}.png`) });
      // bấm thật: mở thẻ mới đúng URL (chặn mạng)
      await p.context().route('https://youtu.be/**', (r) => r.fulfill({ status: 200, body: 'ok' }));
      const [np] = await Promise.all([p.context().waitForEvent('page', { timeout: 4000 }).catch(() => null), p.click('.pm-bub a[data-open]')]);
      ok(`${w}-tr5-the-moi`, np && /youtu\.be\/sMJQBjo07-Q/.test(np.url()) && (await np.evaluate(() => window.opener === null)), np && np.url());
      if (np) await np.close();
      ok(`${w}-hs-khong-nut-them`, !(await p.$('.pm-bar [data-act=addlink]')), null);
      // trang 16: liên kết cũ + liên kết javascript: không có thẻ <a>
      await p.evaluate(() => { location.hash = '#p16'; }); await sleep(900);
      const b = await pinInfo(p, 'lmwytl4aa');
      ok(`${w}-tr16-ghim`, b && b.page === 16 && b.top === '8%' && b.inside && /Xem video phần 1/.test(b.label), b);
      await p.click('.pm-add[data-add="lmwytl4aa"]'); await sleep(300);
      ok(`${w}-tr16-mo`, await p.evaluate(() => { const a = document.querySelector('.pm-bub a[data-open]'); return a && a.href === 'https://youtu.be/kKOAQNegIgY' && /noopener/.test(a.rel); }), null);
      await p.screenshot({ path: path.join(OUT, `T02b-tr16-${w}.png`) });
      await p.evaluate(() => document.querySelector('.pm-bub .t0-btn.ghost') && document.querySelector('.pm-bub .t0-btn.ghost').click());
      await p.click('.pm-add[data-add="lbad"]'); await sleep(300);
      const bad = await p.evaluate(() => { const b = document.querySelector('.pm-bub'); return { a: !!b.querySelector('a'), alert: !!b.querySelector('[role=alert]'), js: /javascript:/.test(b.innerHTML.replace(/<p[^>]*class="pm-add-h"[^>]*>.*?<\/p>/, '')) }; });
      ok(`${w}-url-xau-khong-mo`, !bad.a && bad.alert, bad);
      const all = await p.evaluate(() => T0.classroom.pageAdds().map((x) => x.id).sort());
      ok(`${w}-bo-qua-xoa-va-ghi-de`, JSON.stringify(all) === JSON.stringify(['lbad', 'lmwytdzu2', 'lmwytl4aa']), all);
      ok(`${w}-khong-tran-ngang`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), null);
      ok(`${w}-khong-ghi-db`, (await p.evaluate(() => window.__W.length)) === 0, null);
      ok(`${w}-khong-loi`, !errs.length, errs);
    });
    // --- GV: thêm / sửa / xoá liên kết, ghi quiz/<id> dạng cũ ---
    await open(w, true, SEED, '#p5', async (p, errs) => {
      const add = await p.$('.pm-bar [data-act=addlink]');
      ok(`${w}-gv-nut-them`, !!add, null);
      await add.click(); await sleep(300);
      await p.fill('#pm-add-t', 'Bài đọc thêm'); await p.fill('#pm-add-u', 'ftp://x.uz/a'); await p.fill('#pm-add-y', '30');
      await p.evaluate(() => document.querySelector('.pm-addf').requestSubmit()); await sleep(300);
      ok(`${w}-gv-chan-ftp`, (await p.evaluate(() => window.__W.length)) === 0 && !!(await p.$('.pm-addf')), null);
      await p.fill('#pm-add-u', 'https://kitob.uz/a?b=1');
      await p.evaluate(() => document.querySelector('.pm-addf').requestSubmit()); await sleep(700);
      const w1 = await p.evaluate(() => window.__W.slice(-1)[0]);
      const nid = w1 && w1.p.split('/')[1];
      ok(`${w}-gv-them-ghi-db`, w1 && /^quiz\/l[0-9a-z]+$/.test(w1.p) && w1.d.kind === 'link' && w1.d.url === 'https://kitob.uz/a?b=1' && w1.d.y === 30 && w1.d.pg === 5 && w1.d.title === 'Bài đọc thêm', w1);
      const np = nid && await pinInfo(p, nid);
      ok(`${w}-gv-them-ghim`, np && np.top === '30%' && np.inside, np);
      await p.screenshot({ path: path.join(OUT, `T02b-gv-${w}.png`) });
      // sửa liên kết cũ tr.5
      await p.click('.pm-add[data-add="lmwytdzu2"]'); await sleep(300);
      await p.evaluate(() => [...document.querySelectorAll('.pm-bub button')].find((b) => /Sửa|Tahrir|Изменить/.test(b.textContent)).click()); await sleep(300);
      ok(`${w}-gv-sua-dien-san`, (await p.inputValue('#pm-add-u')) === 'https://youtu.be/sMJQBjo07-Q', null);
      await p.fill('#pm-add-t', 'Xem truyện tranh (2)');
      await p.evaluate(() => document.querySelector('.pm-addf').requestSubmit()); await sleep(600);
      const w2 = await p.evaluate(() => window.__W.slice(-1)[0]);
      ok(`${w}-gv-sua-ghi-db`, w2 && w2.p === 'quiz/lmwytdzu2' && w2.d.title === 'Xem truyện tranh (2)' && w2.d.pg === 5 && w2.d.y === 8 && w2.d.work === 'u1.1.3', w2);
      // xoá: ghi {deleted:true} như bản cũ, ghim biến mất
      await p.click('.pm-add[data-add="lmwytdzu2"]'); await sleep(300);
      await p.evaluate(() => [...document.querySelectorAll('.pm-bub button')].find((b) => /Xoá|O‘chir|Удалить/.test(b.textContent)).click()); await sleep(600);
      const w3 = await p.evaluate(() => window.__W.slice(-1)[0]);
      ok(`${w}-gv-xoa`, w3 && w3.p === 'quiz/lmwytdzu2' && w3.d.deleted === true && !(await p.$('.pm-add[data-add="lmwytdzu2"]')), w3);
      ok(`${w}-gv-khong-tran-ngang`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), null);
      ok(`${w}-gv-khong-loi`, !errs.length, errs);
    });
  }
  R._tong = { pass, fail };
  fs.writeFileSync(path.join(OUT, 'thu-T02b.json'), JSON.stringify(R, null, 1));
  console.log(`T02b: ĐẠT ${pass} · HỎNG ${fail}`);
  process.exit(fail ? 1 : 0);
})();
