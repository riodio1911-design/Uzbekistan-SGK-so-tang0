# Phân tích hai bản mẫu → khung dùng chung

Nguồn đọc (chỉ ĐỌC, lưu ở `khung/_mau/`, không đưa vào git):
- **Adabiyot 11 số** (MAMBQebsKYePo2rf1Zs2wR, bản 1797432504): `index.html` 106 KB (≈100 KB là CSS), `app.js` 436 KB / 3 079 dòng, `live.js` 28 KB, `help.js` 23 KB, `helpdata.js` 24 KB, `langx.js` 55 KB, `lessons.js` + `lessons2.js` 410 KB, `actvi.js` 133 KB, `book.json` 701 KB, `geo.json` 237 KB, 235 ảnh trang `pages/pNNN.webp`, 78 hình cắt `img/`.
- **Falsafa** (Ht6XERTUo6uKnzmastrj5D, bản 1797504939): `index.html` 142 KB, `app.js` 485 KB / 3 575 dòng, 20 file nội dung (`content*.js`, `kb.js`, `majlis.js`, `classai.js`, `motion*.js`…), `book_uz.json`/`book_vi.json`.

Kết luận chính: **`live.js` và `help.js` trùng từng byte** (sha256 1dfa8a1b… và 01d2c882…) và đã được viết theo kiểu có cấu hình (`LIVE.cfg`, `HELP.init({...})`) → đưa nguyên vào khung. Phần còn lại của `app.js` trộn ba thứ: (a) mã nền tảng, (b) tri thức phương pháp (ASLEM / triết học) dạng hằng số, (c) dữ liệu riêng cuốn (nhãn mục, chuỗi tiếng Việt, đường dẫn QR, tên lớp…). Khung tách đúng ba lớp đó.

## 1. Bảng mô-đun / tính năng

Cột **Loại**: `C` = dùng chung (khung), `G-VH` = gói phương pháp văn học ASLEM, `G-TH` = gói triết học, `D` = dữ liệu riêng cuốn. Cột **Mẫu** = có ở Adabiyot 11 số (A) / Falsafa (F). Kích thước = phần mã trong app.js của mẫu.

### Nền (lõi)
| Tính năng | Mẫu | Loại | Ghi chú tách |
|---|---|---|---|
| Nạp `book.json` có thanh tiến độ (stream), `geo.json` | A | C | `loi/nap.js`; F dùng `content*.js` (JS toàn cục) → khung chỉ đọc JSON |
| Song ngữ VI/UZ, bảng chuỗi `T.vi/T.uz` (8 KB A, 42 KB F) | A F | C + D | chuỗi giao diện → `loi/chuoi.js`; chuỗi của sách (nhãn mục LABVI, PVI) → dữ liệu gói/cuốn |
| Giao diện tự động / sáng / tối (`data-mode`), cỡ chữ | A F | C | `loi/giao-dien.js` |
| Điều hướng hash `#u03/15`, mục lục trái, trang chủ | A F | C | `loi/dieu-huong.js` |
| Lưu: `localStorage` + `db data/users/<uid>/<tên>` (gộp khi đăng nhập) | A | C | `loi/luu.js` — `persist/loadDoc` của A, hợp nhất theo id |
| Quyền giáo viên = `user.canEdit()` | A F | C | |
| Trung tâm trợ giúp ❓ theo vai (hs/gv), hướng dẫn từng bước | A F | C (mã) + G/D (bài) | `loi/help.js` nguyên bản; `helpdata` tách: bài chung + bài của gói |
| Hai bản: sách / lớp học (`editions.js` ED_URLS) | F | C + D | `loi/ban.js`: `KH.cfg.ban = 'sach'|'lop'` ẩn/hiện Lớp II |
| Hộp thoại, toast, chọn xác nhận | A F | C | |

### Lớp I — Giáo trình số (đọc)
| Tính năng | Mẫu | Loại | Ghi chú |
|---|---|---|---|
| Hai cách xem: **Văn bản** (chữ đọc lại) / **Trang gốc** (ảnh + lớp phủ) | A | C | `doc/doc.js`; F có 5 tab/mục (văn bản, minh họa, timeline, sơ đồ thuật ngữ, sơ đồ khái niệm) — tab là cấu hình gói |
| Khối: p, v (thơ), lab (nhãn mục), h1/h2, wt (nhan đề tác phẩm), img, tbl | A | C | renderer khối chung |
| Lớp bật/tắt: đánh dấu, chú thích, từ khoá, âm thanh 🔊, chip AI ✦ (`LAY`) | A | C | |
| Đánh dấu 3 màu 🟡🟢🔴 + ghi chú (A: Ấn tượng/Đồng cảm/Thắc mắc; F: Ý chính/Thuật ngữ/Thắc mắc) | A F | C + G | màu là chung; **nhãn** do gói đặt |
| Đánh dấu trên ảnh trang (kéo chuột/bút; chạm = cả câu) nhờ `geo.L` | A | C | |
| Bản dịch tiếng Việt từng trang (AI, bộ nhớ đệm chung) / bản dịch có sẵn | A F | C + D | khung: ưu tiên `vi.json` của cuốn, sau đó AI có nhãn "tham khảo" |
| Giải nghĩa từ khó (AI cấp 2), đọc to (tts), trích dẫn | A | C | |
| Sổ tay (theo bài: đánh dấu, ghi chú, câu hỏi, trả lời) + tải `.md` | A F | C | |
| Nhật ký (những gì HS viết ở các con đường) | A | C | |
| Thẻ ôn từ dấu 🟢, lịch 1→3→7→16→35 ngày | F | C | `doc/the-on.js` |
| Tìm kiếm toàn sách | A F | C | |
| Phụ lục: trục lịch sử, sổ tay lý luận, giá sách mở rộng, bản dịch | A | C (khung) + D | dựng từ `timeline.json`, `glossary.json` |
| Hoạt động của sách thành ô trả lời tại chỗ (`ACTS`, 26 KB + actvi.js 133 KB) | A | C + D | khung: khối `q`/`lab` câu hỏi → ô trả lời; bản dịch câu hỏi là dữ liệu |
| QR của NXB mở video/audio | A | D | danh sách QR là dữ liệu cuốn (chưa làm) |
| Vẽ tay lên sơ đồ, "giảng lại bằng lời của em" | F | C | chưa làm đợt này |

### Lớp II — Lớp học số
| Tính năng | Mẫu | Loại | Ghi chú |
|---|---|---|---|
| Lớp (roster), lớp của HS (`mycls`) | A F | C | `lop/lop.js` |
| Giáo án theo giai đoạn + chip phương pháp (A: 6 giai đoạn ASLEM `STG6`, ma trận `MX`; F: 5 bước + nhánh) | A F | C (máy) + G (giai đoạn, phương pháp) | `lop/giao-an.js` đọc `GOI.giaiDoan`, `GOI.phuongPhap` |
| Dàn slide sinh từ giáo án / giáo án mẫu viết tay (`lessons.js`) | A F | C + D | `lop/slide.js`; giáo án mẫu là `lessons.json` của cuốn |
| Trình chiếu toàn màn hình, phím ←/→, chủ đề (13), chuyển cảnh (9), hiệu ứng (5), bảng vẽ | A F | C | khung: 4 chủ đề + 3 chuyển cảnh đợt này |
| Lớp trực tiếp (room): mã + QR, checkpoint, rẽ nhánh Củng cố/Tiếp/Mở rộng, Màn giáo viên "tàu điện", nhật ký lộ trình | A F | C | `lop/live.js` nguyên bản + nối trong `lop/trinh-chieu.js` |
| Hộp câu hỏi (`qa/{self}` ẩn danh hoặc ghi tên) + trả lời (`ans/{self}`) | A F | C | |
| Bài nộp (`sub/{self}`) + nhận xét | A F | C | |
| Bức tường lớp (`wall/{self}`), FAQ | A | C | chưa làm |
| Seminar bàn tròn 4 vòng (AI + nhóm HS) | F | C + G-TH | chưa làm (khung để chỗ) |
| Trình biên tập dàn slide (40 KB) | A | C | chưa làm |

### Lớp III — Trải nghiệm AI
| Tính năng | Mẫu | Loại | Ghi chú |
|---|---|---|---|
| 7 con đường cảm thụ đặt ở đúng đoạn văn (kế hoạch tự động `plan()` + GV bật/tắt/thêm, AI gợi ý kế hoạch) | A | C (máy neo) + G-VH (danh sách, luật chọn, lời nhắc) | `ai/con-duong.js` + `goi/van-hoc/` |
| Ba nguyên tắc (GUARD) chèn vào mọi lời gọi AI | A | G-VH | `GOI.nguyenTac()` |
| Nhân vật AI đối thoại (có nhãn mô phỏng) | A | C + D | `ai/nhan-vat.js` + `characters.json` |
| Triết gia AI / Majlis / Lộ trình Socrates / bàn tròn / podcast | F | G-TH | ngoài phạm vi đợt này |
| Dẫn nhập "Bước vào thế giới" do GV thêm (hình, video, link) | A | C | chưa làm (25 KB ở mẫu) |
| Viết và nhận phản hồi theo tiêu chí (không viết hộ) | A F | C + G | |
| Động cơ AI ngoại tuyến (luật) khi không có `sample` | F | G-TH | khung chỉ báo "AI chưa sẵn sàng" |

## 2. Ranh giới ba lớp mã
- **Khung (`khung/loi, doc, lop, ai`)**: không chứa một chuỗi nào riêng của Văn học hay của cuốn nào. Mọi tên giai đoạn, con đường, nhãn màu đánh dấu, lời nhắc AI đến từ `window.GOI`.
- **Gói phương pháp (`khung/goi/van-hoc/`)**: ASLEM P01–P07, 7 con đường, 5 vai AI, 3 nguyên tắc, 6 giai đoạn giáo án + phương pháp mỗi giai đoạn, nhãn mục của sách Uzbek (LABVI) và bài trợ giúp riêng. Gói triết học về sau là `goi/triet-hoc/` cùng giao diện.
- **Dữ liệu cuốn (`vanhoc11/`, do V1 làm)**: `book.json`, `geo.json`, ảnh, tuỳ chọn `vi.json`, `glossary.json`, `timeline.json`, `characters.json`, `lessons.json`. `build.py --book vanhoc11` chép vào `dist/vanhoc11/`.

## 3. Hợp đồng dữ liệu db (giữ như mẫu)
`data/users/<uid>/{nb,jr,prog,aw,cards}` (riêng tư) · `qa/{self}` HS ghi, GV đọc · `ans/{self}` GV ghi · `sub/{self}` bài nộp · `cfg/<unit>[@lớp]` kế hoạch con đường / giáo án của GV · `roster` danh sách lớp. Quy tắc ở `khung/CAPABILITIES.json`.
