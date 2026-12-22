/* KHUNG · Lớp I: TƯ LIỆU GẮN VỚI TRANG — mã QR của NXB thành liên kết thật (thẻ trong văn bản + nút trên mã ở ảnh trang),
   thẻ "Lời hay, ý đẹp" theo khối (langx.json), tranh minh hoạ của bài (mediax.json).
   KH.openQR(số) · KH.langxOf(u) → [{q, pg, k, d, w, a}] (cho con đường 4 của Lớp III) · KH.openLangx(u, i) */
(() => {
'use strict';
const KH = window.KH, {$, $$, esc, snip} = KH.u, R = KH.R;
const tx = (a, b) => KH.tx(a, b);
const QK = {V: ['🎬', tx('Video', 'Video')], A: ['🎧', tx('Audio', 'Audio')], P: ['📄', 'PDF']};
const qrList = () => Object.entries(KH.B.qr || {}).map(([num, q]) => ({num, ...q}));
const qrAt = (n, j) => qrList().filter(q => q.k === `${n}:${j}`);
const qrTen = q => KH.L2(q.ten) || `${tx('Mã QR số', 'QR-kod')} ${q.num}`;

/* ---------- QR ---------- */
KH.openQR = num => {
  const q = KH.B.qr?.[num]; if (!q) return; const [ic, kn] = QK[q.kind] || ['▶', 'QR']; const urls = (q.urls || []).filter(u => /^https:\/\//.test(u));
  let h = `<p class="hint">${ic} ${esc(kn)} · ${tx('Mã QR số', 'QR-kod №')} ${esc(num)} · ${tx('trang', 'bet')} ${q.page || ''} · ${tx('tư liệu của nhà xuất bản', 'nashriyot materiali')}</p>`;
  if (!urls.length) h += `<p class="empty">${tx('Mã này chưa có đường dẫn.', 'Havola yoʻq.')}</p>`;
  else if (q.kind === 'P') h += (urls.length > 1 ? `<p>${tx('Tư liệu gồm nhiều tập — chọn tập cần mở:', 'Bir necha jild — tanlang:')}</p>` : '') + `<div class="row">${urls.map((u, i) => `<a class="btn" target="_blank" rel="noopener" href="${esc(u)}">📄 ${urls.length > 1 ? tx('Tập', 'Jild') + ' ' + (i + 1) : tx('Mở PDF', 'PDF ochish')}</a>`).join('')}</div>`;
  else if (q.kind === 'A' && /\.(mp3|m4a|ogg|wav|aac)(\?|$)/i.test(urls[0])) h += `<audio controls preload="none" src="${esc(urls[0])}" style="width:100%"></audio>`;
  else h += `<div class="qrframe"><iframe src="${esc(urls[0])}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen loading="lazy" title="${esc(qrTen(q))}"></iframe></div>`;
  if (urls.length && q.kind !== 'P') h += `<p class="hint"><a href="${esc(urls[0])}" target="_blank" rel="noopener">↗ ${tx('Mở trong cửa sổ mới (nếu khung không phát)', 'Yangi oynada ochish')}</a></p>`;
  KH.dialog(`${ic} ${qrTen(q)}`, h);
};
KH.qrAfter = (n, j) => qrAt(n, j).map(q => { const [ic, kn] = QK[q.kind] || ['▶', 'QR']; return `<button class="qrcard" data-qr="${esc(q.num)}">${ic} <b>${tx('Mã QR số', 'QR-kod')} ${esc(q.num)}</b> · ${esc(kn)} · ${esc(snip(qrTen(q), 70))}</button>`; }).join('') + lxAfter(n, j);
/* trên ảnh trang: nút ngay trên mã QR in trong sách */
const scanQR = n => qrList().filter(q => q.page === n && q.bb).map(q => `<button class="qrov" data-qr="${esc(q.num)}" style="left:${q.bb[0] / 10}%;top:${q.bb[1] / 10}%;width:${(q.bb[2] - q.bb[0]) / 10}%;height:${(q.bb[3] - q.bb[1]) / 10}%" title="${esc(qrTen(q))}" aria-label="${esc(tx('Mở mã QR số', 'QR-kod') + ' ' + q.num)}">${(QK[q.kind] || ['▶'])[0]}</button>`).join('');
const prevScan = KH.scanExtra; KH.scanExtra = n => (prevScan ? prevScan(n) : '') + scanQR(n);

/* ---------- Lời hay, ý đẹp ---------- */
KH.langxOf = u => (KH.B.langx?.[u?.id] || []);
function lxAfter(n, j) {
  if (!R.u || !R.LAY.ai) return ''; const L = KH.langxOf(R.u), k = `${n}:${j}`;
  return L.map((x, i) => x.k === k ? `<button class="lxchip" data-langx="${i}" title="${esc(KH.L2(x.d))}">✨ ${tx('Lời hay, ý đẹp', 'Goʻzal soʻz')} · ${esc(KH.L2(x.d))}</button>` : '').join('');
}
KH.openLangx = (u, i) => {
  const L = KH.langxOf(u), x = L[i]; if (!x) return;
  const body = KH.dialog('✨ ' + tx('Lời hay, ý đẹp', 'Goʻzal soʻz, teran fikr'), `<blockquote class="src">${esc(x.q)}</blockquote><p class="hint">${KH.t('pg')} ${x.pg} · <b>${esc(KH.L2(x.d))}</b></p>
    <div class="note"><b>❓ ${tx('Em nghĩ sao?', 'Siz nima deb oʻylaysiz?')}</b><div>${esc(KH.L2(x.a))}</div><textarea id="lxA" placeholder="${esc(tx('Ghi điều em nhận ra trước khi xem gợi ý…', 'Avval oʻz fikringizni yozing…'))}" style="min-height:60px"></textarea></div>
    <div class="row"><button class="btn ghost" id="lxW">💡 ${tx('Xem cái hay (sau khi em đã nghĩ)', 'Goʻzalligini koʻrish')}</button><button class="btn ghost" id="lxS">💾 ${tx('Lưu vào nhật ký', 'Kundalikka')}</button><button class="ib" data-goblk="${esc(x.k)}">${esc(KH.t('go'))}</button></div><div id="lxO" hidden class="msg ai" data-l="${esc(tx('Gợi ý của sách số (biên soạn sẵn, không phải AI)', 'Tayyor izoh'))}">${esc(KH.L2(x.w))}</div>
    ${L.length > 1 ? `<h4 class="sh">${tx('Câu/khổ thơ để khám phá trong bài', 'Boshqa satrlar')} · ${L.length}</h4>${L.map((y, m) => `<a href="#" class="ali" data-langx="${m}"><span>${m === i ? '▸' : '✨'}</span><b>${esc(snip(y.q, 60))}</b><small>${KH.t('pg')} ${y.pg} · ${esc(KH.L2(y.d))}</small></a>`).join('')}` : ''}`);
  body.querySelector('#lxW').onclick = () => { body.querySelector('#lxO').hidden = false; };
  body.querySelector('#lxS').onclick = () => { const v = body.querySelector('#lxA').value.trim(); if (v) KH.saveJr(4, `«${x.q}» — ${v}`, {k: x.k}); };
};

/* ---------- tranh minh hoạ của bài (mediax) ---------- */
function mediaxHTML(u) {
  const L = (KH.B.mediax?.[u.id] || []).filter(m => m.src); if (!L.length) return '';
  return `<div class="mediax">${L.map(m => `<figure><img loading="lazy" src="${esc(m.src)}" alt="${esc(KH.L2(m.cap))}"><figcaption>${esc(KH.L2(m.cap))}${m.cr ? `<small>${esc(m.cr)}</small>` : ''}</figcaption></figure>`).join('')}<p class="hint">${tx('Tranh minh hoạ bổ sung (không có trong sách in) — nguồn ghi dưới mỗi tranh.', 'Qoʻshimcha rasmlar (bosma kitobda yoʻq).')}</p></div>`;
}
KH.on('unit', u => { const h = mediaxHTML(u); if (!h) return; const head = document.querySelector('#main .uhead'); if (head && !head.querySelector('.mediax')) head.insertAdjacentHTML('beforeend', h); });

document.addEventListener('click', e => {
  const q = e.target.closest('[data-qr]'); if (q && KH.B.qr?.[q.dataset.qr]) { e.preventDefault(); e.stopPropagation(); KH.openQR(q.dataset.qr); return; }
  const l = e.target.closest('[data-langx]'); if (l && R.u) { e.preventDefault(); e.stopPropagation(); KH.openLangx(R.u, +l.dataset.langx); return; }
  const g = e.target.closest('[data-goblk]'); if (g) { $('#dlg').close(); KH.gotoBlock(g.dataset.goblk); }
}, true);
})();
