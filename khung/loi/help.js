/* Trung tâm trợ giúp ❓ – help desk + self-tutorial, shared by Adabiyot 11 and Falsafa.
   HELP.init({book, lang(), isT(), busy(), go(where), where(), ask(prompt)->Promise<string>|null, guides:{hs, gv}, data:window.HELPDATA}) */
(() => {
  'use strict';
  let C = null, open = false, view = {k: 'home'}, role = null, tour = null;
  const D = () => (C && C.data) || window.HELPDATA || {arts: [], start: {}};
  const vi = () => !C || C.lang() !== 'uz', tx = (a, b) => vi() ? a : (b || a), L2 = v => Array.isArray(v) ? tx(v[0], v[1]) : (v || '');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[ʻʼ‘’`']/g, '');
  const LS = {get(k, d) { try { const v = localStorage.getItem('help.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('help.' + k, JSON.stringify(v)); } catch (e) {} }};
  const done = () => LS.get('done', {}), markDone = id => { const d = done(); d[id] = Date.now(); LS.set('done', d); };
  const arts = () => D().arts.filter(a => a.role === 'all' || a.role === role);
  const art = id => D().arts.find(a => a.id === id);

  const CSS = `
#hlpBtn{position:fixed;right:16px;bottom:16px;z-index:60;width:48px;height:48px;border-radius:50%;border:0;background:#0a5f6b;color:#fff;font:700 22px/48px system-ui,sans-serif;box-shadow:0 4px 14px rgb(0 0 0/.3);cursor:pointer}
#hlpBtn:hover{background:#08505a}#hlpBtn.off{display:none}
body.presenting #hlpBtn,body:has(#pres:not([hidden])) #hlpBtn,body:has(.semov) #hlpBtn{display:none}
#hlp{position:fixed;top:0;right:0;bottom:0;width:min(440px,100vw);z-index:95;background:var(--hp-bg,#fff);color:var(--hp-ink,#17222e);box-shadow:-8px 0 30px rgb(0 0 0/.25);display:flex;flex-direction:column;font:15px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif;transform:translateX(105%);transition:transform .2s}
#hlp.on{transform:none}
@media (prefers-color-scheme:dark){#hlp{--hp-bg:#14202c;--hp-ink:#e8eef5;--hp-mut:#9fb2c4;--hp-line:#2a3a4b;--hp-soft:#1c2c3c}}
:root[data-theme="dark"] #hlp,:root.dark #hlp{--hp-bg:#14202c;--hp-ink:#e8eef5;--hp-mut:#9fb2c4;--hp-line:#2a3a4b;--hp-soft:#1c2c3c}
:root[data-theme="light"] #hlp,:root[data-theme="day"] #hlp{--hp-bg:#fff;--hp-ink:#17222e;--hp-mut:#5b6b7a;--hp-line:#dde4ea;--hp-soft:#eef5f6}
#hlp .hh{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--hp-line,#dde4ea)}
#hlp .hh b{flex:1;font-size:16px}#hlp .hx{border:0;background:var(--hp-soft,#eef5f6);color:inherit;width:34px;height:34px;border-radius:50%;cursor:pointer;font-size:15px}
#hlp .hs{padding:10px 14px 6px}#hlp .hs input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1.5px solid var(--hp-line,#cfd9e0);background:transparent;color:inherit;font-size:15px}
#hlp .hr{display:flex;gap:6px;padding:0 14px 6px}#hlp .hr button{border:1.5px solid #0a5f6b;background:transparent;color:inherit;border-radius:999px;padding:4px 12px;font-size:13px;cursor:pointer}#hlp .hr button[aria-pressed="true"]{background:#0a5f6b;color:#fff}
#hlp .hb{flex:1;overflow:auto;padding:4px 14px 14px}
#hlp h4{margin:14px 0 6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--hp-mut,#5b6b7a)}
#hlp .ha{display:flex;gap:8px;align-items:flex-start;width:100%;text-align:left;border:0;border-bottom:1px solid var(--hp-line,#e6ecf0);background:transparent;color:inherit;padding:9px 2px;font-size:14.5px;cursor:pointer}
#hlp .ha:hover{background:var(--hp-soft,#eef5f6)}#hlp .ha i{font-style:normal;width:20px;flex:none;text-align:center}#hlp .ha small{display:block;color:var(--hp-mut,#5b6b7a);font-size:12.5px}
#hlp .ha.dn i{color:#1f8a5b}
#hlp .hp{background:var(--hp-soft,#eef5f6);border-radius:14px;padding:12px;margin:10px 0}
#hlp .hp .bar{height:8px;border-radius:6px;background:var(--hp-line,#d5dee5);overflow:hidden;margin:6px 0}#hlp .hp .bar s{display:block;height:100%;background:#1f8a5b}
#hlp .hst{counter-reset:s;list-style:none;padding:0;margin:8px 0}
#hlp .hst li{counter-increment:s;position:relative;padding:6px 0 8px 36px;border-bottom:1px dashed var(--hp-line,#dde4ea)}
#hlp .hst li::before{content:counter(s);position:absolute;left:0;top:6px;width:26px;height:26px;border-radius:50%;background:#0a5f6b;color:#fff;font:700 13px/26px system-ui;text-align:center}
#hlp .hst li .lk{font-size:12.5px;color:#0a7a88;border:0;background:none;padding:0;cursor:pointer;text-decoration:underline}
#hlp .hbt{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
#hlp .hbt button,#hlp .hbt a{border:1.5px solid #0a5f6b;background:transparent;color:inherit;border-radius:10px;padding:8px 12px;font-size:14px;cursor:pointer;text-decoration:none}
#hlp .hbt .pri{background:#0a5f6b;color:#fff}
#hlp .hq{border-top:1px solid var(--hp-line,#dde4ea);padding:10px 14px 12px;background:var(--hp-bg,#fff)}
#hlp .hq form{display:flex;gap:6px}#hlp .hq input{flex:1;min-width:0;padding:9px 11px;border-radius:10px;border:1.5px solid var(--hp-line,#cfd9e0);background:transparent;color:inherit;font-size:14.5px}
#hlp .hq button{border:0;background:#0a5f6b;color:#fff;border-radius:10px;padding:0 14px;font-weight:700;cursor:pointer}
#hlp .hans{white-space:normal;background:var(--hp-soft,#eef5f6);border-radius:12px;padding:10px 12px;margin:8px 0;font-size:14.5px}
#hlp .mut{color:var(--hp-mut,#5b6b7a);font-size:13px}
#hlpT{position:fixed;inset:0;z-index:2147483000;pointer-events:none}
#hlpT .ring{position:fixed;border-radius:10px;box-shadow:0 0 0 4px #f5b301,0 0 0 9999px rgb(0 0 0/.55);transition:all .2s;pointer-events:none}
#hlpT .tip{position:fixed;width:min(340px,calc(100vw - 24px));background:#fff;color:#17222e;border-radius:14px;padding:12px 14px;box-shadow:0 10px 30px rgb(0 0 0/.4);pointer-events:auto;font:14.5px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif}
#hlpT .tip small{display:block;color:#5b6b7a;font-size:12px;margin-bottom:4px}#hlpT .tip .miss{color:#a14a00;font-size:13px;margin-top:6px}
#hlpT .tip nav{display:flex;gap:6px;justify-content:flex-end;margin-top:10px}#hlpT .tip nav button{border:1.5px solid #0a5f6b;background:#fff;color:#0a5f6b;border-radius:9px;padding:6px 12px;font-weight:700;cursor:pointer}#hlpT .tip nav .pri{background:#0a5f6b;color:#fff}
`;
  function sheet() { if (document.getElementById('hlpCss')) return; const s = document.createElement('style'); s.id = 'hlpCss'; s.textContent = CSS; document.head.appendChild(s); }

  // ---------- search ----------
  function score(a, q) {
    const toks = fold(q).split(/[^a-z0-9]+/).filter(w => w.length > 1); if (!toks.length) return 0;
    const ti = fold(L2(a.t) + ' ' + a.t[0] + ' ' + (a.t[1] || '')), kw = fold(a.kw || ''), body = fold(a.s.map(s => L2(s) + ' ' + s[0]).join(' '));
    let sc = 0; toks.forEach(w => { if (ti.includes(w)) sc += 5; if (kw.includes(w)) sc += 4; if (body.includes(w)) sc += 1; });
    return sc;
  }
  const search = q => arts().map(a => [score(a, q), a]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).map(x => x[1]);

  // ---------- render ----------
  const row = a => `<button class="ha${done()[a.id] ? ' dn' : ''}" data-ha="${a.id}"><i>${done()[a.id] ? '✓' : (a.ic || '•')}</i><span>${esc(L2(a.t))}${a.tour !== false && a.s.some(s => s[2]) ? ` <small>👉 ${tx('có hướng dẫn trên màn hình', 'ekranda koʻrsatma')}</small>` : ''}</span></button>`;
  function homeHTML() {
    const d = D(), st = (d.start[role] || []).map(art).filter(Boolean), dn = done(), n = st.filter(a => dn[a.id]).length;
    const w = C.where ? C.where() : '', here = arts().filter(a => a.at && a.at.includes(w) && !st.includes(a)).slice(0, 5);
    const cats = [...new Set(arts().map(a => L2(a.c)))];
    return `${st.length ? `<div class="hp"><b>🎓 ${tx('Tự học trong 10 phút', '10 daqiqada oʻrganing')}</b> · ${n}/${st.length}<div class="bar"><s style="width:${Math.round(n / st.length * 100)}%"></s></div><span class="mut">${n === st.length ? tx('Em đã đi hết lộ trình làm quen. Tra thêm bất cứ lúc nào bên dưới.', 'Tanishuv yoʻli tugadi.') : tx('Làm lần lượt; mỗi bài có nút “Chỉ cho tôi” tô sáng đúng nút trên màn hình.', 'Ketma-ket bajaring; “Koʻrsat” tugmasi ekrandagi tugmani yoritadi.')}</span>${st.map(row).join('')}</div>` : ''}
      ${here.length ? `<h4>📍 ${tx('Cho màn hình này', 'Shu ekran uchun')}</h4>${here.map(row).join('')}` : ''}
      ${cats.map(c => { const l = arts().filter(a => L2(a.c) === c && !st.includes(a) && !here.includes(a)); return l.length ? `<h4>${esc(c)}</h4>${l.map(row).join('')}` : ''; }).join('')}
      ${guideLinks()}`;
  }
  function guideLinks() { const g = C.guides || {}; const ls = [role === 'gv' && g.gv ? [g.gv, tx('Sách hướng dẫn giáo viên', 'Oʻqituvchi qoʻllanmasi')] : null, g.hs ? [g.hs, tx('Sách hướng dẫn học sinh', 'Oʻquvchi qoʻllanmasi')] : null].filter(Boolean);
    return ls.length ? `<h4>📘 ${tx('Đọc đầy đủ, có hình minh hoạ', 'Toʻliq qoʻllanma')}</h4><div class="hbt">${ls.map(([u, n]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join('')}</div>` : ''; }
  function artHTML(a) {
    const hasTour = a.tour !== false && a.s.some(s => s[2]);
    const rel = (a.rel || []).map(art).filter(Boolean);
    return `<button class="ha" data-hk="home" style="border:0">‹ ${tx('Tất cả chủ đề', 'Barcha mavzular')}</button>
      <h3 style="margin:6px 0 2px">${a.ic || ''} ${esc(L2(a.t))}</h3><div class="mut">${esc(L2(a.c))}${a.min ? ' · ⏱ ~' + a.min + tx(' phút', ' daq.') : ''}</div>
      ${a.p ? `<p>${md(L2(a.p))}</p>` : ''}
      <ol class="hst">${a.s.map((s, i) => `<li>${md(L2(s))}${s[2] && a.tour !== false ? ` <button class="lk" data-ht="${i}">👉 ${tx('chỉ chỗ này', 'koʻrsat')}</button>` : ''}</li>`).join('')}</ol>
      ${a.n ? `<p class="mut">💡 ${md(L2(a.n))}</p>` : ''}
      <div class="hbt">${hasTour ? `<button class="pri" data-ht="0">👉 ${tx('Chỉ cho tôi từng bước', 'Qadamma-qadam koʻrsat')}</button>` : ''}<button data-hd="${a.id}">${done()[a.id] ? '✓ ' + tx('Đã làm được', 'Bajarildi') : '👍 ' + tx('Em làm được rồi', 'Uddaladim')}</button><button data-hno="${a.id}">👎 ${tx('Vẫn chưa được', 'Hali chiqmadi')}</button></div>
      <div id="hlpNo"></div>
      ${rel.length ? `<h4>${tx('Xem thêm', 'Yana')}</h4>${rel.map(row).join('')}` : ''}`;
  }
  function render() {
    const el = document.getElementById('hlp'); if (!el) return;
    const T = C.isT && C.isT();
    if (!role) role = T ? 'gv' : 'hs';
    const q = view.k === 'search' ? view.q : '';
    el.querySelector('.hh b').textContent = '❓ ' + tx('Trợ giúp', 'Yordam') + ' · ' + C.book;
    el.querySelector('.hs input').placeholder = tx('Em cần làm gì? Ví dụ: nộp bài, vào lớp, mã QR…', 'Nima qilmoqchisiz? Masalan: topshiriq, sinf, QR…');
    el.querySelector('.hr').innerHTML = T ? `<button data-hrole="hs" aria-pressed="${role === 'hs'}">${tx('Học sinh', 'Oʻquvchi')}</button><button data-hrole="gv" aria-pressed="${role === 'gv'}">${tx('Giáo viên', 'Oʻqituvchi')}</button>` : '';
    el.querySelector('.hq input').placeholder = tx('✦ Hỏi trợ lý bằng lời của em…', '✦ Yordamchidan soʻrang…');
    const b = el.querySelector('.hb');
    if (view.k === 'art') { const a = art(view.id); b.innerHTML = a ? artHTML(a) : homeHTML(); }
    else if (view.k === 'search') { const r = search(q); b.innerHTML = r.length ? `<h4>${tx('Kết quả', 'Natijalar')} · ${r.length}</h4>${r.map(row).join('')}<p class="mut">${tx('Không thấy đúng ý? Gõ câu hỏi vào ô ✦ Hỏi trợ lý ở dưới.', 'Topilmadimi? Pastdagi ✦ yordamchidan soʻrang.')}</p>` : `<p class="mut">${tx('Chưa tìm thấy bài nào. Thử từ khác, hoặc hỏi trợ lý ở dưới.', 'Topilmadi. Pastdagi yordamchidan soʻrang.')}</p>`; }
    else if (view.k === 'ans') b.innerHTML = view.html;
    else b.innerHTML = homeHTML();
    b.scrollTop = 0;
  }
  function build() {
    if (document.getElementById('hlp')) return; sheet();
    const btn = document.createElement('button'); btn.id = 'hlpBtn'; btn.type = 'button'; btn.textContent = '?'; btn.title = 'Trợ giúp / Yordam (?)'; btn.setAttribute('aria-label', 'Trợ giúp'); btn.onclick = () => toggle(true); document.body.appendChild(btn);
    const el = document.createElement('aside'); el.id = 'hlp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Trợ giúp');
    el.innerHTML = `<div class="hh"><b></b><button class="hx" data-hx aria-label="Đóng">✕</button></div><div class="hs"><input type="search" autocomplete="off"></div><div class="hr"></div><div class="hb"></div><div class="hq"><form><input autocomplete="off"><button>✦</button></form><div class="mut" style="margin-top:4px" id="hlpAiNote"></div></div>`;
    document.body.appendChild(el);
    const inp = el.querySelector('.hs input');
    inp.addEventListener('input', () => { view = inp.value.trim() ? {k: 'search', q: inp.value.trim()} : {k: 'home'}; render(); });
    el.addEventListener('click', e => {
      const t = e.target.closest('button,a'); if (!t) return;
      if (t.dataset.hx != null) return toggle(false);
      if (t.dataset.hk === 'home') { view = {k: 'home'}; inp.value = ''; return render(); }
      if (t.dataset.hrole) { role = t.dataset.hrole; view = {k: 'home'}; return render(); }
      if (t.dataset.ha) { view = {k: 'art', id: t.dataset.ha}; return render(); }
      if (t.dataset.ht != null) { e.preventDefault(); return startTour(art(view.id), +t.dataset.ht); }
      if (t.dataset.hd) { markDone(t.dataset.hd); return render(); }
      if (t.dataset.hno) { const a = art(t.dataset.hno); const box = el.querySelector('#hlpNo'); box.innerHTML = `<div class="hans">${tx('Thử thế này:', 'Mana bunday:')}<br>• ${tx('gõ đúng điều em thấy vào ô ✦ Hỏi trợ lý (ví dụ thông báo lỗi);', 'koʻrgan xabarni ✦ yordamchiga yozing;')}<br>• ${tx('xem bài “Sự cố thường gặp”;', '“Muammolar” boʻlimini koʻring;')}<br>• ${role === 'hs' ? tx('hỏi thầy cô ở tab 📤 Gửi giáo viên, ghi rõ bài và nút em đã bấm.', 'oʻqituvchiga yozing.') : tx('mở sách hướng dẫn đầy đủ bên dưới.', 'toʻliq qoʻllanmani oching.')}</div>${guideLinks()}`; el.querySelector('.hq input').value = L2(a.t) + ': '; return; }
    });
    el.querySelector('.hq form').addEventListener('submit', e => { e.preventDefault(); const q = el.querySelector('.hq input').value.trim(); if (q) askAI(q); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && open && !tour) toggle(false);
      if (e.key === '?' && !open && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') && !document.activeElement?.isContentEditable && !(C.busy && C.busy())) { e.preventDefault(); toggle(true); } });
    setInterval(() => { const off = !!(C.busy && C.busy()) || open || !!tour; btn.classList.toggle('off', off); }, 700);
  }
  function toggle(on) { open = on; const el = document.getElementById('hlp'); if (!el) return; el.classList.toggle('on', on); if (on) { render(); setTimeout(() => el.querySelector('.hs input').focus({preventScroll: true}), 50); } }

  // ---------- AI help desk ----------
  async function askAI(q) {
    const note = document.getElementById('hlpAiNote');
    const r = search(q).slice(0, 4);
    const fallback = why => { view = {k: 'ans', html: `<div class="hans">${esc(why)}</div>${r.length ? `<h4>${tx('Các bài có thể giúp', 'Yordam beradigan maqolalar')}</h4>${r.map(row).join('')}` : `<p class="mut">${tx('Chưa có bài phù hợp.', 'Mos maqola yoʻq.')}</p>`}<button class="ha" data-hk="home" style="border:0">‹ ${tx('Tất cả chủ đề', 'Barcha mavzular')}</button>`}; render(); };
    if (!C.ask) return fallback(tx('Trợ lý AI chưa bật trên trang này. Đây là các bài khớp với câu hỏi:', 'AI yoqilmagan. Mos maqolalar:'));
    view = {k: 'ans', html: `<div class="hans">✦ ${tx('Đang tìm câu trả lời trong sách hướng dẫn…', 'Qoʻllanmadan qidirilmoqda…')}</div>`}; render(); note.textContent = '';
    const corpus = arts().map(a => `[${a.id}] ${a.t[0]}: ${a.s.map(s => s[0]).join(' / ')}${a.n ? ' (' + (Array.isArray(a.n) ? a.n[0] : a.n) + ')' : ''}`).join('\n');
    const prompt = `You are the help desk inside the digital textbook "${C.book}". The user is a ${role === 'gv' ? 'teacher' : 'student'}. Answer ONLY from the help articles below (they describe the real buttons). If the articles do not cover the question, say so briefly and suggest asking the ${role === 'gv' ? 'school administrator' : 'teacher'}. Write in ${vi() ? 'Vietnamese' : 'Uzbek (Latin script)'}, as 2–6 short numbered steps, naming buttons exactly as written. Do not do schoolwork for the student. On the LAST line write: ARTICLES: id1, id2 (1–3 most relevant ids).\n\nHELP ARTICLES:\n${corpus}\n\nQUESTION: ${q}`;
    try {
      const txt = await C.ask(prompt); if (!txt) return fallback(tx('Trợ lý chưa trả lời được. Đây là các bài khớp:', 'Javob yoʻq. Mos maqolalar:'));
      const m = txt.match(/ARTICLES?:\s*([^\n]*)\s*$/i), ids = m ? m[1].split(/[,\s]+/).map(s => s.replace(/[\[\]]/g, '')).filter(Boolean) : [];
      const body = m ? txt.slice(0, m.index).trim() : txt.trim(), refs = [...new Set([...ids.map(art).filter(Boolean), ...r.slice(0, 1)])].slice(0, 3);
      view = {k: 'ans', html: `<div class="mut">❔ ${esc(q)}</div><div class="hans">${md(body)}</div><p class="mut">✦ ${tx('Câu trả lời do AI soạn từ sách hướng dẫn; nếu khác với màn hình, làm theo bài bên dưới.', 'AI qoʻllanma asosida yozdi.')}</p>${refs.length ? `<h4>${tx('Làm theo bài có hướng dẫn', 'Maqola boʻyicha')}</h4>${refs.map(row).join('')}` : ''}<button class="ha" data-hk="home" style="border:0">‹ ${tx('Tất cả chủ đề', 'Barcha mavzular')}</button>`};
      render();
    } catch (e) { fallback(tx('Trợ lý chưa trả lời được (', 'Javob yoʻq (') + (e && e.message || e) + '). ' + tx('Đây là các bài khớp:', 'Mos maqolalar:')); }
  }

  // ---------- guided tour ----------
  const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.right > 2 && r.left < innerWidth - 2 && getComputedStyle(el).visibility !== 'hidden'; };
  const find = sel => [].concat(sel).map(s => [...document.querySelectorAll(s)].find(vis)).find(Boolean) || null;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function startTour(a, from) {
    if (!a) return; toggle(false); const steps = a.s; let i = from || 0;
    let host = document.getElementById('hlpT'); if (!host) { host = document.createElement('div'); host.id = 'hlpT'; document.body.appendChild(host); }
    tour = {a}; let cur = null;
    const place = () => {
      const ring = host.querySelector('.ring'), tip = host.querySelector('.tip'); if (!tip) return;
      if (cur && vis(cur)) { let r = cur.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { cur.scrollIntoView({block: 'center'}); r = cur.getBoundingClientRect(); } const p = 6; Object.assign(ring.style, {display: '', left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + 2 * p + 'px', height: r.height + 2 * p + 'px'});
        const tw = tip.offsetWidth, th = tip.offsetHeight, W = innerWidth, H = innerHeight; let x = Math.min(Math.max(12, r.left), W - tw - 12), y = r.bottom + 14;
        if (y + th > H - 12) y = r.top - th - 14; if (y < 12) { y = Math.min(H - th - 12, Math.max(12, r.top)); x = r.right + 14 + tw < W ? r.right + 14 : Math.max(12, r.left - tw - 14); }
        y = Math.max(12, Math.min(H - th - 12, y)); x = Math.max(12, Math.min(W - tw - 12, x));
        Object.assign(tip.style, {left: x + 'px', top: y + 'px'});
      } else { Object.assign(ring.style, {display: 'none'}); Object.assign(tip.style, {left: (innerWidth - tip.offsetWidth) / 2 + 'px', top: (innerHeight - tip.offsetHeight) / 2 + 'px'}); }
    };
    const end = (fin) => { host.innerHTML = ''; tour = null; removeEventListener('resize', place); removeEventListener('scroll', place, true); clearInterval(tk); if (fin) markDone(a.id); view = {k: 'art', id: a.id}; toggle(true); };
    const tk = setInterval(place, 400);
    addEventListener('resize', place); addEventListener('scroll', place, true);
    const show = async () => {
      const s = steps[i]; cur = null;
      host.innerHTML = `<div class="ring" style="display:none"></div><div class="tip"><small>${esc(L2(a.t))} · ${tx('bước', 'qadam')} ${i + 1}/${steps.length}</small><div>${tx('', '')}${md(L2(s))}</div><div class="miss" hidden></div><nav><button data-tv="x">✕</button>${i ? `<button data-tv="p">‹ ${tx('Trước', 'Oldingi')}</button>` : ''}<button class="pri" data-tv="n">${i < steps.length - 1 ? tx('Tiếp', 'Keyingi') + ' ›' : '✓ ' + tx('Xong', 'Tayyor')}</button></nav></div>`;
      host.querySelector('nav').onclick = e => { const v = e.target.closest('button')?.dataset.tv; setTimeout(() => { if (v === 'x') end(false); else if (v === 'p') { i--; show(); } else if (v === 'n') { if (i < steps.length - 1) { i++; show(); } else end(true); } }, 30); };
      place();
      if (s[2]) {
        const o = s[3] || {};
        if (o.go && C.go && !(C.where && C.where() === o.go)) { try { await C.go(o.go); } catch (e) {} await wait(800); }
        cur = find(s[2]);
        if (!cur && o.pre) { for (const p of [].concat(o.pre)) { const pe = find(p); if (pe) { pe.click(); await wait(400); } } cur = find(s[2]); }
        if (cur) { cur.scrollIntoView({block: 'center', inline: 'nearest'}); await wait(250); }
        else { const m = host.querySelector('.miss'); if (m) { m.hidden = false; m.textContent = '⚠ ' + (o.miss ? L2(o.miss) : tx('Nút này chưa hiện trên màn hình lúc này. Làm theo hướng dẫn trong khung, rồi bấm Tiếp.', 'Bu tugma hozir koʻrinmayapti. Koʻrsatmaga amal qiling.')); } }
      }
      place();
    };
    setTimeout(show, 30);
  }

  window.HELP = {
    init(cfg) { C = Object.assign({book: '', lang: () => 'vi', isT: () => false}, cfg); build(); },
    open(id) { if (!C) return; if (id && art(id)) view = {k: 'art', id}; toggle(true); },
    refresh() { if (open) render(); },
    setRole(r) { role = r; }
  };
})();
