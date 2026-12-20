/* KHUNG · nạp dữ liệu cuốn sách theo khung/YEU-CAU-V1.md (book.json + geo.json + các file tuỳ chọn).
   KH.B = {book, units, unitById, secName, geo, vi, glossary, timeline, characters, lessons, doiChieu, plain(), blockAt()} */
(() => {
'use strict';
const KH = window.KH, {strip} = KH.u;
async function fetchJSON(url, onProg) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  if (!onProg || !r.body) return r.json();
  const tot = +r.headers.get('content-length') || 0, rd = r.body.getReader(), parts = []; let got = 0;
  for (;;) { const {done, value} = await rd.read(); if (done) break; parts.push(value); got += value.length; onProg(got, tot); }
  return JSON.parse(new TextDecoder().decode(await new Blob(parts).arrayBuffer()));
}
const opt = url => fetch(url).then(r => r.ok ? r.json() : null).catch(() => null);
/* chữ thuần của một khối — PHẢI khớp textContent của khối khi hiển thị (thơ: các dòng nối liền, không dấu cách) */
const plain = b => !b ? '' : b.t === 'v' ? (b.lines || []).map(strip).join('') : b.t === 'tbl' ? (b.rows || []).map(r => r.join(' | ')).join('\n') : b.t === 'img' ? '' : strip(b.html || '');
const readable = b => !b ? '' : b.t === 'v' ? (b.lines || []).map(strip).join('\n') : plain(b);

KH.nap = async onProg => {
  const F = KH.cfg.files;
  const book = await fetchJSON(F.book, onProg);
  const [geo, ...rest] = await Promise.all([opt(F.geo), ...KH.cfg.opt.map(opt)]);
  const extra = Object.fromEntries(KH.cfg.opt.map((f, i) => [f.replace(/\.json$/, '').replace(/-(\w)/g, (_, c) => c.toUpperCase()), rest[i]]));
  if (book.title && !window.KH_CFG?.title) KH.cfg.title = book.title;
  if (book.lang_src) KH.cfg.lang_src = book.lang_src;
  const units = (book.units || []).map((u, i) => {
    const p = Array.isArray(u.p) ? u.p : String(u.p || '').replace(/[\[\]\s]/g, '').split(',').map(Number);
    return Object.assign({}, u, {i, p: [p[0] || u.pages?.[0]?.n || 0, p[1] || u.pages?.at(-1)?.n || 0]});
  });
  const B = KH.B = {
    book, units, unitById: Object.fromEntries(units.map(u => [u.id, u])),
    secName: Object.fromEntries(book.sections || []),
    geo: geo || {}, vi: extra.vi || {}, glossary: extra.glossary || [], timeline: extra.timeline || [], characters: extra.characters || {},
    lessons: extra.lessons || {}, doiChieu: extra.doiChieu || {},
    plain, readable,
    blockAt(u, k) { const [n, j] = String(k).split(':').map(Number); const pg = u.pages.find(p => p.n === n); return pg ? pg.b[j] : null; },
    unitOfPage(n) { return units.find(u => n >= u.p[0] && n <= u.p[1]) || null; },
    pageText(p) { return p.b.map(readable).filter(Boolean).join('\n'); },
    unitText(u, max = 30000) { return u.pages.map(p => `--- ${KH.t('pg')} ${p.n} ---\n${B.pageText(p)}`).join('\n').slice(0, max); },
    blocks(u) { const out = []; u.pages.forEach(p => p.b.forEach((b, j) => out.push({n: p.n, j, k: p.n + ':' + j, b, tx: readable(b)}))); return out; }
  };
  /* chỉ mục tìm kiếm */
  B.idx = [];
  for (const u of units) for (const p of u.pages) p.b.forEach((b, j) => { const t = readable(b); if (t) B.idx.push({u: u.id, k: p.n + ':' + j, n: p.n, t, f: KH.u.fold(t)}); });
  B.nPages = book.pages || Math.max(0, ...units.map(u => u.p[1]));
  return B;
};
})();
