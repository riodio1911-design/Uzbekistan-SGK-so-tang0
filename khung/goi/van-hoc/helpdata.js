/* Bài trợ giúp cho sách Văn học dựng trên khung. Mỗi bước: [vi, uz, selector?, {go, pre}?]  — go: 'home' | 'unit' | 'cls' | 'apx' */
window.HELPDATA = (() => {
  const C = {start: ['Bắt đầu', 'Boshlash'], read: ['Đọc giáo trình', 'Oʻqish'], ai: ['Trải nghiệm AI', 'AI tajribasi'], nb: ['Sổ tay & ôn tập', 'Daftar'], tch: ['Với giáo viên', 'Oʻqituvchi bilan'],
    plan: ['Soạn giáo án', 'Dars rejasi'], pres: ['Trình chiếu', 'Taqdimot'], live: ['Lớp trực tiếp', 'Jonli dars'], mng: ['Quản lý lớp', 'Sinf'], fix: ['Sự cố thường gặp', 'Muammolar']};
  const H = {go: 'home'}, U = {go: 'unit'}, CL = {go: 'cls'};
  const a = (id, role, c, ic, t, s, x) => Object.assign({id, role, c: C[c], ic, t, s}, x || {});
  const arts = [
    a('hs-start', 'hs', 'start', '🏠', ['Làm quen trang chủ và mở bài đầu tiên', 'Bosh sahifa'], [
      ['Bấm tên sách ở góc trái để về trang chủ bất cứ lúc nào.', 'Sarlavha – bosh sahifa.', '#brand'],
      ['Trang chủ giới thiệu **ba lớp**: I Giáo trình số · II Lớp học số · III Trải nghiệm AI.', 'Uch qatlam.', '.layers3', H],
      ['Bấm một ô bài để mở, hoặc **Đọc tiếp** để quay lại bài đang đọc.', 'Darsni oching.', '.gi', H]
    ], {min: 1, at: ['home'], rel: ['hs-read']}),
    a('hs-read', 'hs', 'read', '📖', ['Đọc bài: Văn bản và Trang gốc', 'Matn va asl sahifa'], [
      ['Hai nút **Văn bản / Trang gốc**: chữ đọc lại hoặc ảnh trang sách in. Mỗi trang cũng có nút lật riêng.', 'Ikki koʻrinish.', '[data-view="scan"]', U],
      ['Các chip **Đánh dấu · Thuật ngữ · Nghe · Trải nghiệm** bật/tắt từng lớp.', 'Qatlamlar.', '.lay', U],
      ['🔊 cạnh đoạn thơ/đoạn dài để nghe đọc.', '🔊 tinglash.']
    ], {min: 1, at: ['unit'], rel: ['hs-mark']}),
    a('hs-mark', 'hs', 'read', '🖍', ['Đánh dấu 🟡🟢🔴 và ghi chú', 'Belgilash'], [
      ['**Bôi đen** một đoạn (trên Trang gốc: chạm một dòng hoặc kéo qua nhiều dòng).', 'Matnni tanlang.', '.pbody', U],
      ['Chọn màu: 🟡 **Ấn tượng**, 🟢 **Lời hay · từ ngữ**, 🔴 **Thắc mắc**; ✎ để ghi chú.', 'Rang tanlang.'],
      ['Chữ tô 🟢 tự thành **thẻ ôn**; 🔴 có thể gửi giáo viên bằng ❓.', '🟢 – kartochka.']
    ], {kw: 'boi den to mau highlight ghi chu', rel: ['hs-nb']}),
    a('hs-ai', 'hs', 'ai', '✦', ['Con đường trải nghiệm ✦', 'Tajriba yoʻllari'], [
      ['Chip **✦** đặt ngay ở đoạn văn phù hợp; danh sách đầy đủ ở tab **✦ Trải nghiệm** bên phải.', 'Chip ✦.', '#stabs [data-tab="path"]', U],
      ['AI có **vai** rõ ràng (người dựng khung cảnh, nhân vật, bạn đọc…) và **không cảm nhận thay em**: em viết trước, AI hỏi sau.', 'AI siz uchun his qilmaydi.'],
      ['Mọi lời thoại nhân vật và phần tưởng tượng đều có **nhãn sáng tạo**, tách khỏi nguyên tác.', 'Ijod belgisi.'],
      ['Bấm **Lưu vào nhật ký** để giữ bài viết của em.', 'Kundalikka saqlang.']
    ], {kw: 'ai con duong cam thu nhan vat', rel: ['fx-ai']}),
    a('hs-nb', 'hs', 'nb', '📒', ['Sổ tay, Nhật ký, Thẻ ôn', 'Daftar, kundalik, kartochka'], [
      ['Tab **Sổ tay**: các chỗ đánh dấu theo màu, ghi chú, câu hỏi đã gửi; tải về .md.', 'Daftar.', '#stabs [data-tab="nb"]', U],
      ['Tab **Nhật ký**: những gì em viết ở phần Trải nghiệm.', 'Kundalik.', '#stabs [data-tab="jr"]', U],
      ['Tab **Thẻ ôn**: nghĩ trước rồi lật; ✓ đẩy lịch ôn ra xa (1 → 3 → 7 → 16 → 35 ngày).', 'Kartochkalar.', '#stabs [data-tab="fc"]', U]
    ], {kw: 'so tay nhat ky the on flashcard'}),
    a('hs-send', 'hs', 'tch', '📤', ['Hỏi giáo viên và nộp bài', 'Savol va ish yuborish'], [
      ['Bôi đen đoạn chưa hiểu → **❓ Hỏi giáo viên** (có thể ẩn danh).', '❓ – savol.'],
      ['Tab **📤 Gửi GV**: xem trả lời của giáo viên, nộp bài mới.', '📤.', '#stabs [data-tab="in"]', U]
    ], {kw: 'hoi giao vien nop bai'}),
    a('hs-live', 'hs', 'tch', '👥', ['Vào lớp trực tiếp bằng điện thoại', 'Jonli darsga kirish'], [
      ['Quét **QR** trên màn chiếu, hoặc bấm **👥** rồi gõ mã lớp.', '👥 va kod.', '#bLive'],
      ['Khi màn chiếu tới **điểm kiểm tra**, chọn một đáp án; câu trả lời không ghi tên.', 'Javob anonim.']
    ], {kw: 'lop truc tiep live qr'}),
    a('gv-plan', 'gv', 'plan', '🗺', ['Giáo án 6 giai đoạn ASLEM', '6 bosqichli dars'], [
      ['Nút **II · Lớp học số** trên thanh trên (chỉ giáo viên thấy).', 'II tugmasi.', '#nav [data-v="cls"]'],
      ['Chọn bài và lớp; mỗi giai đoạn bấm **chip phương pháp**, đặt số phút.', 'Usul chiplari.', '.mchips', CL],
      ['Thước **ASLEM P01–P07** cho biết giáo án đã phủ những mô-đun nào.', 'ASLEM.', '.meter', CL],
      ['**💾 Lưu giáo án** (lưu riêng cho lớp nếu đã chọn lớp) hoặc **▶ Trình chiếu**.', 'Saqlash.', '[data-save]', CL]
    ], {min: 2, at: ['cls']}),
    a('gv-present', 'gv', 'pres', '📽', ['Trình chiếu, chủ đề, phím tắt', 'Taqdimot'], [
      ['Tab **Dàn slide** chọn chủ đề và chuyển cảnh, bấm một slide để chiếu từ đó.', 'Slaydlar.', '[data-ct="deck"]', CL],
      ['Phím **→/←** chuyển slide · **L** lớp trực tiếp · **B** màn đen · Esc thoát.', 'Tugmalar.']
    ]),
    a('gv-live', 'gv', 'live', '📡', ['Lớp trực tiếp, checkpoint, rẽ nhánh', 'Jonli dars'], [
      ['Đang chiếu, nhấn **L**: hiện mã lớp + QR. Slide 🧭 gửi câu hỏi xuống điện thoại.', 'L – kod.'],
      ['Sau checkpoint chọn **🔁 Củng cố / ➡ Tiếp tục / 🚀 Mở rộng**; slide nhánh tương ứng được chèn.', 'Tarmoqlanish.'],
      ['**📱 Màn giáo viên** mở cửa sổ điều khiển (bản đồ “tàu điện”).', 'Oʻqituvchi ekrani.']
    ], {rel: ['fx-live']}),
    a('gv-q', 'gv', 'mng', '❓', ['Hộp câu hỏi và bài nộp', 'Savollar va ishlar'], [
      ['Tab **Hộp câu hỏi** và **Bài nộp** trong Lớp học số; gõ trả lời/nhận xét rồi **Gửi**.', 'Javob yozing.', '[data-ct="qa"]', CL]
    ]),
    a('gv-paths', 'gv', 'mng', '✦', ['Bật/tắt con đường cho từng bài', 'Yoʻllarni sozlash'], [
      ['Trong bài, tab **✦ Trải nghiệm**: bỏ chọn “hiện cho HS” để ẩn; **＋** để thêm con đường neo vào đoạn đang xem.', 'Koʻrsatish/yashirish.', '#stabs [data-tab="path"]', U]
    ]),
    a('fx-ai', 'all', 'fix', '⚠', ['AI không trả lời', 'AI javob bermayapti'], [
      ['Lần đầu dùng AI, claude.ai hỏi quyền – bấm **Cho phép**. Cần đăng nhập.', 'Ruxsat bering.']
    ]),
    a('fx-live', 'all', 'fix', '⚠', ['Không vào được lớp trực tiếp', 'Jonli darsga kirolmayapman'], [
      ['Kiểm tra mã lớp; điện thoại cần đăng nhập claude.ai và mở đúng link sách.', 'Kod va login.']
    ])
  ];
  return {arts, start: {hs: ['hs-start', 'hs-read', 'hs-mark', 'hs-ai', 'hs-nb'], gv: ['gv-plan', 'gv-present', 'gv-live', 'gv-q']}};
})();
