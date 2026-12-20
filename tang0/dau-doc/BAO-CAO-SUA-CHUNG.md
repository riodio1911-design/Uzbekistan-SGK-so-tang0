# Báo cáo sửa chung sau Parity 5 cuốn (làm lại ngày 20/12/2026)

Đợt sửa ngày 27/11 bị mất khi container bị thay. Một agent làm lại cả ba phần theo thứ tự L → N → R. Danh sách việc lấy từ `doi-dang/SUA-CHUNG.md`. Ba commit: `b49689b` (L), `4bade23` (N), và commit phần R (ghi trong CHANGELOG).

## Cách thử
- Dựng lại bằng `python3 -I build.py --book all`. Lệnh chạy sạch.
- Bộ thử nằm ở `_thu/sua/`. Tất cả chạy Playwright ở 390×844 và 1280×800, thiết lập mặc định. AI, `user` và `downloads` được giả lập.
  - `thu-L.js`, `thu-N.js`, `thu-R.js`: thử từng mục.
  - `hoi-quy.js` và `so-sanh.py`: kiểm tra hồi quy Kimyo 8 và Fizika 8.
- Ảnh chụp lưu ở `_thu/sua/_anh/`, không đưa vào git.
- Thử T5 L06 bằng mp3 60 s sinh bằng ffmpeg. Máy chủ `http.server` không hỗ trợ Range, đúng tình huống gây lỗi.

## Đã xong: mọi mục P0 và P1

### L
| Mục | Kết quả đo |
|---|---|
| T5 L06 (P0) | Lần chạm đầu trước đây phát từ 0 s, nay phát từ 27,5 s. Máy chủ không cho tua thì tải tệp thành blob. Lời gọi cũ bị dừng không còn tự phát. |
| B5 L06, T5 A03 | Có `T0.media.voiceSource`, `setVoiceSource` và `T0.ui.speechControls()`. Áp cho cả trình phát video và thanh phát nhỏ. |
| B5 V01 | Trình phát video có CC, tốc độ, toàn màn hình và thời lượng. Đo được: 0:01 / 2:07, đổi sang 1,5× thì còn 1:29. CC tắt thì ẩn thuyết minh. Thân hộp không tràn ở 390. |
| A5 B12 | Gõ xong 0,7 s thì tự lưu và hiện "✓ Đã tự lưu nháp". Tải lại trang, ô được điền lại. |
| T5 W06 | `T0.classroom.exportWork()` xuất tệp HTML qua capability `downloads`; không có capability thì tải qua blob. Nút do N gắn. |
| T5 A02 | `T0.media.queue` và `T0.ui.miniPlayer`: có ⏮ ⏯ ⏭ ■, chọn tốc độ, nhãn "2 / 3 · …". Robo tự lùi lên trên thanh phát. |
| I5 D01, I5 T01 | Demo mở từ ghim tự chạy (nút hiện "❚❚ Dừng"). GV thấy nút "🎬 Thay bằng video" (db `media/<id>`); học sinh không thấy. |
| T5 L07 | Mô phỏng nhúng nhận `S.text = 'both'` khi đọc vi và bật kèm bản gốc uz. Học sinh không thấy nhãn "Mã cũ (tạm)" (M05). |
| A5 T01, B5 T01 | `T0.classroom.editBlock/canEdit/edits`. Sửa đề và đáp án theo ngôn ngữ đang đọc, ẩn hoặc hiện. Lưu db `edit/<id>`, không có db thì lưu cục bộ. Áp khi tải và phát `t0:contentedit`. Đã thử sửa đề `u1.1.9` và ẩn bài. |

### N
| Mục | Kết quả đo |
|---|---|
| T5 L04 (P0) | Ngăn dịch trang 11 có 2–3 đoạn chữ clip (uz, vi, ru) kèm nút Nghe. Nhãn ghim là chữ thật, không còn `l11-b0`. Chạm ghim thì hiện bong bóng chữ. |
| A5 L02 | Chạm dòng thì phát và hiện bong bóng uz + vi trên đúng trang chứa dòng, kể cả ở 1280. |
| A5 B01 | 197 câu hỏi trên trang có ô trả lời (ghi vào `T0.answers`) và nút Nhận xét AI. Lời nhắc gửi AI dài 5.139 ký tự, có văn bản tác phẩm. Có nút "Mở bài". |
| A5 A01, T5 A02 | Nút 🎧 "Nghe cả trang" theo cờ `page_audio_queue`. Tô dòng hoặc ghim đang đọc. Lật trang thì dừng. |
| A5 B02 | Trong Bài học, `ai_context` là văn bản của bài: lời nhắc dài 5.170 ký tự, có "Text before the question". Mẫu `open_feedback` đã có `{{context}}`; thêm khối tùy chọn vào `hint` và `open_grade`. `kiem-tra-loi-nhac.py` đạt. |
| M5 W02 | Ở 1280: Enter thì chấm ô (thêm lớp `bad`/`ok`) và sang ô sau. Ở 390: Enter lưu, chấm và mở ngay bảng nhập của ô kế tiếp; chữ gõ tiếp vào đúng ô mới. |
| M5 W04 | Trong vở có nút "‹ Về sách giáo khoa", quay về đúng trang SGK đang đọc. Thêm P2 W05: link `#w5` mở trang 9 của vở. |
| T5 R07 (N) | Có sự kiện `t0:route` {page, volume, lesson, unit, from}. |
| T5 M03, M04 | Mô phỏng `lab13` có tiêu đề "Hạt nảy mầm cần những điều kiện gì?". Hoạt động có khung "📋 Hướng dẫn" kèm nút Nghe. |
| T5 W04 | Bút, bút dạ, tẩy, 4 màu và nút xóa trang, theo cờ `ink_on_page`. Nét lưu theo trang và còn sau khi tải lại. |
| B5 L01, G07, B07, A03 | Bài học hiện song ngữ theo `T0.dual`: 35 dòng gốc. `#l5` mở đúng bài 5 và hash được giữ. Làm xong bài tập thì danh sách hiện "✓ 5 · …". Màn thuật ngữ có 35 mục, tìm "hujayra" ra 3. |
| I5 D01 (N), A5/B5 T01 (N) | Ghim truyền `{autoplay:true}`. Có nút ✎ ở 14 khối bài (B5) và ở bài tập. Khối bị ẩn: học sinh không thấy, GV thấy mờ. |

### R
| Mục | Kết quả |
|---|---|
| T5 R07 | Sang trang 11 thì Robo hiện bong bóng "1.1. Hoa – Hoa có cấu tạo như thế nào?", kèm các nút Đố nhanh, Hỏi đáp, Nhắc bài tập. |
| A5 B02 (R) | Như dòng A5 B02 ở bảng N. |

### P2 đã làm thêm
- M5 M01: số dùng khoảng trắng hẹp.
- M5 V07: nút "Thay video" theo cờ `teacher_media_replace`.
- M5/A5 B02: ô bỏ trống không tô đỏ (`short_answer`).
- B5 G11: tên sách không lặp số lớp và không lộ mã sách.
- I5 L08: phụ đề demo song ngữ.
- T5 M05, T5 L09.
- M5 W05.
- R05/R06/R12: thêm thẻ "Gõ đáp án thế nào?" dựng từ dữ liệu cuốn (quy tắc chấm, dạng bài, ô trên trang) và thẻ "Nghe sách thế nào?". Mỗi cuốn có 5–6 thẻ.
- R08: nhập khóa cũ `robo:tasks`.
- R09: nút "🤖 Đố nhanh" trong Bài học.

## Còn lại (P2) và lý do
Đây là các mục ưu tiên thấp chưa làm kịp trong lượt này. Không mục nào chặn.
- M5 W06: mục lục vở 52 bộ.
- M5 W07: chip điểm thang 10 và 2 bộ khi trải trang. Phần này nằm trong `classroom.renderBar` và cần thử với db lớp.
- T5 L08: thẻ phân loại song ngữ.
- T5 G02: trang vừa khung.
- T5 W03: nút Kiểm tra trên trang vở (nút ✓ chung đã có).
- A5: bảng điền đồng bộ với bài; nhãn "giọng máy · bản dịch chưa duyệt".
- B5 G03/G04: trang chủ và giới thiệu chương có nút Nghe.
- R05: thẻ 6 cho Matematika và Kimyo. Hai cuốn này không có chữ sống hay ghim nghe nên không có thẻ Nghe; hiện có 5 thẻ.
- Chưa thử với dịch vụ thật: db `edit/` và `media/` thật, capability `downloads` thật, AI thật.

## So sánh Kimyo 8 và Fizika 8
Cùng một kịch bản `hoi-quy.js` chạy trước khi sửa (`_goc/`) và sau khi sửa (`_moi/`), mỗi lần ở 390 và 1280. Kịch bản gồm:
- mở mặc định;
- mở ngăn dịch;
- chạm vùng chữ;
- mở ghim video, bài tập, hình;
- mở Robo;
- danh sách ngôn ngữ;
- các chế độ.

`so-sanh.py` kết luận: **TỤT: 0**, 0 lỗi console ở cả hai lần.
- Hai cuốn chỉ thay đổi ở hai chỗ:
  - Hộp video có thêm 3 nút (CC, giọng, toàn màn hình) và đồng hồ thời lượng: từ 13 lên 16 nút.
  - Dòng phụ đầu trang bỏ mã sách: "8 lớp" thay cho "kimyo8 · 8 lớp".
- Thanh công cụ, số ghim, số vùng dịch, nội dung ngăn dịch và độ tràn ngang không đổi.
- Thẻ Hướng dẫn của Robo có thêm "Gõ đáp án thế nào?".
- Các cờ mới (`page_audio_queue`, `ink_on_page`, `workbook_export`, `teacher_content_edit`, `glossary_view`) đều đang tắt ở hai cuốn này.
- Không chạy lại `doi-dang/kimyo8/_cong-cu/chay.sh`, vì kịch bản này cần bản cũ `fix/kimyo8/index.html`, hiện không có trong repo.

## Bổ sung 21/12/2026: A5 T02b (P1 mới của Parity lần 2)
- **L** `modules/classroom.js`: đọc db `quiz/` dạng bản cũ (`{kind:'link', pg, y, title, url, work, v}`, bộ câu hỏi thêm id `x…`, `{deleted:true}`), API `T0.classroom.pageAdds(page)`, `safeUrl`, `saveLink`, `removeAdd`, sự kiện `t0:pageadds`. Không đổi schema; ghi mới cũng theo dạng cũ.
- **N** `modes/pin.js`: ghim liên kết/câu hỏi GV ở x 95 %, y theo db; liên kết mở bằng `<a target=_blank rel="noopener noreferrer">`, chỉ http/https. GV: nút 🔗+, Sửa, Xoá.
- Thử `_thu/sua/thu-T02b.js`: 42/42 ở 390 và 1280. `hoi-quy.js` Kimyo 8, Fizika 8: TỤT 0. Chi tiết: `doi-dang/adabiyot5/BAO-CAO-LAN2.md`.
