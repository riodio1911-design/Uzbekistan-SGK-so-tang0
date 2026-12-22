/* GÓI PHƯƠNG PHÁP · VĂN HỌC (ASLEM). Khung gọi các hàm/khoá dưới đây; gói Triết học sau này cung cấp cùng giao diện.
   Giao diện gói (window.GOI):
     ten, mau{y,g,r}, baLop[[tên, mô tả]], tenPhan(sec), nhanMuc(text)→vi|null,
     conDuong[{n, k, ma, ten, mo, vai, cauHoi[], kieu, task}], chonDuong(u)→[{n,k,why}],
     nguyenTac(), nhanSangTao, giaiDoan[{k, ic, ten, ms{khoá:[vi,uz]}}], phuongPhap(k, m)→{pp, pm, gv}, moDun{P01…}, nhomPP[], lopAI[],
     checkpoint{c1,c2}, nhanVatPrompt(nv, u), vietPhanHoi() */
(() => {
'use strict';
const H = window.GOI_VH_HS, KH = window.KH;
const tx = (a, b) => KH.tx(a, b), L2 = v => KH.L2(v);
const strip = s => KH.u.strip(s);

/* ---------- 7 con đường cảm thụ (khung lựa chọn, không phải 7 bước bắt buộc) ---------- */
const CAU = {
  1: [['Em đoán câu chuyện diễn ra ở đâu, vào thời nào?', 'Voqea qayerda, qachon boʻlib oʻtadi deb oʻylaysiz?'], ['Nếu bước vào không gian ấy, em nghe thấy gì đầu tiên?', 'U yerga kirsangiz, birinchi nimani eshitasiz?'], ['Em chờ đợi điều gì ở tác phẩm này?', 'Asardan nimani kutasiz?']],
  2: [['Em muốn hỏi nhân vật điều gì nhất?', 'Qahramondan nimani soʻramoqchisiz?'], ['Có lúc nào em không đồng ý với nhân vật?', 'Qahramon bilan qachon kelishmaysiz?']],
  3: [['Cách đọc nào khiến em xúc động hơn?', 'Qaysi oʻqish sizni koʻproq taʼsirlantirdi?'], ['Từ hay chi tiết nào khiến em chú ý?', 'Qaysi soʻz yoki tafsilot eʼtiboringizni tortdi?'], ['Vì sao?', 'Nega?']],
  4: [['Chữ nào trong đoạn này em thấy hay, đẹp hoặc lạ?', 'Qaysi soʻz goʻzal yoki gʻayrioddiy?'], ['Nếu thay chữ ấy bằng một chữ khác, điều gì mất đi?', 'Uni boshqa soʻz bilan almashtirsak, nima yoʻqoladi?']],
  5: [['Điều gì đã xảy ra trước/sau đoạn này mà tác giả không kể?', 'Muallif aytmagan nima boʻlgan?'], ['Kể lại từ góc nhìn của một nhân vật khác?', 'Boshqa qahramon nigohidan?']],
  6: [['Điều gì ở lại với em sau khi đọc?', 'Oʻqigandan keyin sizda nima qoldi?'], ['Câu nào em muốn đọc lại cho bạn nghe?', 'Qaysi satrni doʻstingizga oʻqib berardingiz?']],
  7: [['Tác phẩm khiến em nghĩ đến ai trong cuộc sống của mình?', 'Asar sizga kimni eslatdi?'], ['Viết vài dòng gửi nhân vật.', 'Qahramonga bir necha satr yozing.']]
};
const KIEU = {1: 'chat', 2: 'nhanvat', 3: 'nghe2', 4: 'chat', 5: 'viet', 6: 'chat', 7: 'viet'};
const MA = {1: 'P01', 2: 'P02', 3: 'P03', 4: 'P04', 5: 'P05', 6: 'P06', 7: 'P07'};
const TASK2 = {
  char: `PATHWAY 2 "Feel the Character" — your role: the character, speaking in the first person, simulated by AI. Speak ONLY within what the text below allows: the character's situation, choices and words. If asked about anything the text does not show, say you cannot know it from the work. Keep each reply under 90 words, end with a question back to the student. Never claim to be the real author or a real person.`,
  lang: `PATHWAY 4 "Appreciate Language" — your role: a guide to the beauty of words. Look at the passage below with the student: point to 2–3 concrete word choices, images, rhythms or things left unsaid (quote them in the original). Name the literary device briefly. Do not say what the student should feel; ask which word struck them and why.`
};
const conDuong = H.PATHS.map(p => ({
  n: p.n, k: p.k, ma: MA[p.n], ten: [p.vi[0], p.uz[0]], mo: [p.vi[1], p.uz[1]], vai: [p.vi[2], p.uz[2]], en: H.PWY[p.n - 1][2],
  cauHoi: CAU[p.n], kieu: KIEU[p.n], why: [H.WHY.vi[p.n], H.WHY.uz[p.n]], task: H.TASK[p.k] || TASK2[p.k] || ''
}));

/* ---------- chọn chỗ neo cho từng con đường (tổng quát hoá plan() của bản mẫu) ---------- */
function chonDuong(u) {
  const bl = KH.B.blocks(u);
  const lab = re => bl.find(x => x.b.t === 'lab' && re.test(x.tx));
  const wtI = bl.findIndex(x => x.b.t === 'wt'); const after = wtI >= 0 ? bl.slice(wtI) : bl;
  const vN = after.filter(x => x.b.t === 'v').reduce((a, x) => a + x.b.lines.length, 0), pN = after.filter(x => x.b.t === 'p' && x.tx.length > 200).length;
  const poetry = u.kind ? u.kind === 'tho' : vN > pN * 3;
  const dlg = after.filter(x => x.b.t === 'p' && /^\s*[–—-]\s/.test(x.tx)), quotes = (after.map(x => x.tx).join(' ').match(/[“«]/g) || []).length;
  const pre = lab(/MUTOLAADAN|Trước khi đọc/i), disc = lab(/MUHOKAMA|thảo luận/i), ij = lab(/Ijodiy|sáng tạo/i), labo0 = lab(/LABORATORIYA|O.ylab/i);
  const labo = labo0 && bl.indexOf(labo0) > wtI ? labo0 : null;
  const vs = after.filter(x => x.b.t === 'v'), longP = after.filter(x => x.b.t === 'p' && x.tx.length > 350);
  const last = after.filter(x => x.b.t === 'p' || x.b.t === 'v').at(-1) || bl.at(-1);
  const out = []; const add = (n, x) => { if (x && !out.some(o => o.n === n)) out.push({n, k: x.k}); };
  add(1, pre || bl.find(x => /^(wt|h1|h2)$/.test(x.b.t)) || bl[0]);
  if (wtI < 0 && u.kind !== 'tho' && u.kind !== 'truyen') add(6, disc || last);
  else {
    if (dlg.length >= 3 || (poetry && quotes >= 8)) add(2, dlg[0] || after.find(x => /[“«]/.test(x.tx)));
    add(3, poetry ? vs[0] : longP[0] || after.find(x => x.b.t === 'p'));
    add(4, poetry ? (vs[1] || vs[0]) : (longP[1] || longP[0]));
    if (ij || dlg.length >= 3) add(5, ij || longP.at(-1));
    add(6, disc || last); add(7, labo || last);
  }
  return out;
}

/* ---------- nguyên tắc chèn vào mọi lời gọi AI ---------- */
const nhanSangTao = ['Tưởng tượng — không có trong nguyên tác', 'Tasavvur — asl matnda yoʻq'];
const nguyenTac = () => `You are a reading companion inside a digital edition of the literature textbook "${L2(KH.cfg.title)}". Non-negotiable principles:
1. The original work is the centre: rely only on the excerpt supplied. Quote the original verbatim when you cite. If something is not in the excerpt, say so plainly instead of inventing it.
2. Feelings belong to the student: never tell the student what to feel, never give a model interpretation or a sample answer, never write the student's text for them. Open things up with questions.
3. Creation is kept apart from the original: anything imagined must be marked [${L2(nhanSangTao)}]. Simulated dialogue is labelled as AI simulation, never attributed to the author.
Audience: 16–17-year-old students. Be warm, brief (under 140 words unless asked), concrete. Reply in ${KH.lang === 'uz' ? 'Uzbek (Latin script)' : 'Vietnamese'}.`;

/* ---------- giáo án 6 giai đoạn ---------- */
const giaiDoan = H.STG.filter(s => !s.legacy).map(s => ({k: s.k, ic: s.ic, en: s.en, ten: [s.vi, s.uz], hanhTrinh: H.JRN[s.k], ms: s.ms}));
const PHUT = {warm: 5, read: 10, feel: 8, disc: 10, create: 7, reflect: 5};
const phuongPhap = (k, m) => { const r = H.MX[k + '.' + m] || [[], [], '', '']; return {pp: r[0], pm: r[1], gv: tx(r[2], r[3] || r[2])}; };
const checkpoint = {
  c1: {sau: 'read', q: ['Em hiểu đoạn vừa đọc đến đâu?', 'Oʻqilgan parchani qay darajada tushundingiz?'], opts: [['😕 Chưa rõ nội dung', '😕 Mazmuni tushunarsiz'], ['🙂 Hiểu ý chính', '🙂 Asosiy fikrni tushundim'], ['😀 Hiểu và có cảm nhận riêng', '😀 Tushundim, oʻz fikrim bor']], ok: 2,
    re: ['Đọc lại cùng nhau + AI giải thích từ khó', 'Birga qayta oʻqish + AI izoh'], ex: ['Câu hỏi thử thách + AI đào sâu', 'Qiyin savol + AI']},
  c2: {sau: 'disc', q: ['Em đã tự trả lời câu hỏi thảo luận bằng lời của mình chưa?', 'Muhokama savoliga oʻz soʻzlaringiz bilan javob bera olasizmi?'], opts: [['😕 Chưa, còn lúng túng', '😕 Hali qiynalyapman'], ['🙂 Được, có dẫn chứng', '🙂 Ha, dalil bilan'], ['😀 Được, và có cách hiểu khác', '😀 Ha, boshqa talqinim ham bor']], ok: 2,
    re: ['Khung câu trả lời: Theo em… vì… chi tiết “…” cho thấy…', 'Javob qolipi'], ex: ['Phản biện: một cách hiểu đối lập', 'Raddiya: qarama-qarshi talqin']}
};
const nhanVatPrompt = (nv, u, ctx) => `${nguyenTac()}\n\n${TASK2.char}\n\nCHARACTER: ${L2(nv.n)}${nv.role ? ' — ' + L2(nv.role) : ''}.\nWORK: ${u.title}.\n\nTEXT:\n${ctx}`;
const vietPhanHoi = () => `Give feedback on the student's writing about the work, on four criteria, one or two lines each: argument (luận điểm), evidence from the text (dẫn chứng — quoted?), structure (cấu trúc), expression (diễn đạt). Name one strength first. Do NOT rewrite the text, do NOT supply a model answer, do NOT give a grade. End with one question that sends the student back to a specific line.`;

/* ---------- hoạt động của sách: 9 loại (khung nhận diện từ label.kind của V1, nhãn chữ là dự phòng) ---------- */
const hoatDong = {
  loai: {truoc_khi_doc: 'pre', nhac_lai: 'pre', thao_luan: 'disc', nhom: 'group', tranh_luan: 'group', sang_tao: 'create', phong_thi_nghiem_van: 'create',
    nhiem_vu: 'task', nghien_cuu: 'task', suy_ngam: 'think', bay_to: 'think', kien_thuc: 'know', ly_thuyet: 'know', thu_vi: 'know', luu_y: 'know',
    goi_y: 'media', doc_them: 'read', doc_doc_lap: 'read'},
  nhan: [[/MUTOLAADAN\s+OLDIN/i, 'pre'], [/^\s*Eslang/i, 'pre'], [/KELING|MUHOKAMA/i, 'disc'], [/Guruh|munozara/i, 'group'],
    [/Ijodiy|Loyiha|Sahna|LABORATORIYA|Taqdimot|Ko.rsatma|^\s*Bugun|Kelajakda/i, 'create'], [/Topshiriq|^\s*Baho|Tadqiq/i, 'task'],
    [/O.ylab\s+ko.ring|Munosabat/i, 'think'], [/Bilib\s+oling|NAZARIY|Bu\s*.\s*qiziq|Eslatma/i, 'know'], [/Tavsiya/i, 'media'], [/Mutolaa|Mustaqil/i, 'read']],
  /* một khối là "câu hỏi/nhiệm vụ" cần ô trả lời: có dấu hỏi, đánh số, hoặc kết thúc bằng thức mệnh lệnh tiếng Uzbek (-ing, -ng) */
  cauHoi: /\?|(i?ng|ing|lang|ring|ting)[.!]?\s*$|^\s*\d+\s*\.|^\s*[•●]/,
  noiTiep: /^[a-zʻ‘’]/,
  ten: {pre: ['🔮', 'Trước khi đọc', 'Oʻqishdan oldin'], disc: ['💬', 'Thảo luận', 'Muhokama'], think: ['💭', 'Suy ngẫm', 'Mulohaza'], task: ['✎', 'Nhiệm vụ', 'Topshiriq'],
    create: ['🎨', 'Sáng tạo', 'Ijod'], group: ['👥', 'Hoạt động nhóm', 'Guruh'], know: ['💡', 'Kiến thức', 'Bilim'], media: ['🎧', 'Nghe – xem', 'Tinglash'], read: ['📖', 'Đọc thêm', 'Mutolaa']},
  tranhLuan: /munozara/i,
  tieuChi: [['Bám văn bản, có dẫn chứng', 'Matnga tayangan, dalilli'], ['Mỗi thành viên đều có phần', 'Har bir aʼzoning hissasi bor'], ['Trình bày rõ ràng, đúng giờ', 'Aniq va oʻz vaqtida taqdimot'], ['Có cách hiểu riêng của nhóm', 'Guruhning oʻz talqini']],
  vai: [['Trưởng nhóm', 'Guruh sardori'], ['Thư ký', 'Kotib'], ['Người tìm dẫn chứng', 'Dalil izlovchi'], ['Người trình bày', 'Taqdimotchi'], ['Người phản biện', 'Opponent']]
};

window.GOI = {
  hoatDong,
  ten: 'van-hoc', tenDayDu: ['Văn học · ASLEM', 'Adabiyot · ASLEM'],
  mau: {y: ['Ấn tượng', 'Taʼsirli'], g: ['Lời hay · từ ngữ', 'Goʻzal soʻz'], r: ['Thắc mắc', 'Savol']},
  baLop: [[['I · Giáo trình số', 'I · Raqamli darslik'], ['Đọc nguyên tác (văn bản và trang gốc), đánh dấu, ghi chú, sổ tay, thẻ ôn.', 'Asl matn, belgilar, daftar, kartochkalar.']],
    [['II · Lớp học số', 'II · Raqamli sinf'], ['Giáo án 6 giai đoạn ASLEM, trình chiếu, lớp trực tiếp, hộp câu hỏi.', '6 bosqichli dars, taqdimot, jonli dars.']],
    [['III · Trải nghiệm AI', 'III · AI tajribasi'], ['7 con đường cảm thụ. AI tạo điều kiện, không cảm nhận thay em.', '7 idrok yoʻli. AI siz uchun his qilmaydi.']]],
  nhanMuc(raw) { const t = String(raw).replace(/\s+/g, ' ').trim(); for (const [re, vi] of H.LABVI) if (re.test(t)) return t.match(re)[0].replace(re, vi); for (const [re, vi] of H.PVI) if (re.test(t)) return t.replace(re, vi); return null; },
  conDuong, chonDuong, nguyenTac, nhanSangTao, nhanVatPrompt, vietPhanHoi,
  giaiDoan, PHUT, phuongPhap, checkpoint,
  moDun: H.PMN, nhomPP: H.PPN, lopAI: H.GAI,
  nguyenTacHS: ['<b>Nguyên tắc:</b> AI không cảm nhận thay em. Tác phẩm gốc là trung tâm; cảm nhận là của em; mọi sáng tạo được tách bạch với nguyên tác.', '<b>Tamoyil:</b> AI siz uchun his qilmaydi. Asl asar markazda; taassurot sizniki; ijod asl matndan ajratiladi.']
};
})();
