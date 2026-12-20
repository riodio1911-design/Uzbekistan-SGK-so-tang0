# Parity lần 2 – Adabiyot 5 (dd2, 21/12/2026)

**Kết luận: ĐẠT** (cập nhật 21/12 sau khi Sửa chung L+N sửa T02b, commit `2acddd3`). Sáu mục P1 của lần 1 đều đã ngang. P1 mới phát hiện ở lần đo này (T02b: 2 liên kết GV trong db `quiz/`) nay đã **ngang**. Không còn P0/P1. Nhóm Robo và nhóm ngôn ngữ không có mục "thiếu".

> Lần đo đầu (trước khi sửa T02b) kết luận CHƯA ĐẠT; mục "P1 mới (lần 2)" bên dưới giữ nguyên mô tả lỗi và thêm phần "Đã sửa".

## Cách đo
- Dựng tầng 0 sau đợt sửa chung R·L·N. `book.json` có 1.063 clip giọng Nga trong tổng 1.103 clip; 13 file `audio_ru` là file mới.
- Bản cũ: mã của artifact 1ej8BJtWKpfHEGc7Bm5mq3, lưu ở `_cu/index.html`. db cũ chỉ đọc (`quiz`).
- Playwright ở 390×844 và 1280×800, thiết lập mặc định, AI giả lập.
- Bộ thử: `_thu/sua/thu-{L,N,R}.js`, `hoi-quy.js`, `doi-dang/_cong-cu/lan2-ru.js`, `lan2-p2.js`.

## Mục P1 của lần 1
| Mục | Lần 2 | Đo được |
|---|---|---|
| L02 chạm dòng hiện bản dịch | **ngang** | Chạm dòng thì phát và hiện bong bóng uz + vi ("– Ha, shunday ekan. / – Ừ, đúng là có như vậy."). Bong bóng nằm trên đúng trang chứa dòng, cả ở 1280. |
| A01 Nghe cả trang | **ngang** | Nút 🎧 có trên thanh. Thanh phát mini hiện "2 / 5" (390) và "3 / 6" (1280), tô dòng đang đọc. |
| B01 câu hỏi trên trang | **ngang** | Chạm câu hỏi mở ô trả lời; bài làm lưu lại. Nhận xét AI gửi lời nhắc 5.139 ký tự, có văn bản tác phẩm. |
| B12 tự lưu | **ngang** | Hiện "✓ Đã tự lưu nháp"; tải lại trang thì ô được điền lại. |
| B02 AI kèm văn bản tác phẩm | **ngang** | Trong Bài học, lời nhắc dài 5.170 ký tự, có văn bản tác phẩm. |
| T01 GV sửa câu hỏi | **ngang** | Có nút ✎. Sửa `items.0.prompt.vi` của `u1.1.9` thì bản sửa được áp; ẩn bài được. |

## P1 mới (lần 2)
**A5 T02b – 2 liên kết GV đã thêm trên bản cũ sẽ mất khi phát hành vào URL cũ.**
- db cũ `quiz/` (đọc ngày 21/12) có 2 tài liệu `kind:"link"` do GV tạo ngày 27/11:
  - "Xem truyện tranh", tr.5, gắn tác phẩm `u1.1.3`;
  - "Xem video phần 1", tr.16.
  Cả hai trỏ tới YouTube. Bản cũ hiện chúng thành ghim trên trang, tại `pg` và `y`.
- Bản mới không đọc `quiz/`: `quiz` chỉ xuất hiện trong `classroom.dbRules`. Lần 1 xếp mục T02 ("GV thêm câu hỏi/liên kết vào trang") là P2 vì chưa biết có dữ liệu thật. Nay đã có dữ liệu GV đang dùng, nên phát hành sẽ làm mất nội dung GV đã tạo. Vì vậy nâng lên P1.
- Việc cần giao:
  - **L** (`modules/classroom.js`): nạp `quiz/*` (dạng cũ `{kind:'link'|…, pg, y, title, url, work, v}`), đưa ra qua `T0.classroom.pageAdds(page)` và sự kiện `t0:pageadds`.
  - **N** (`modes/pin.js`): vẽ ghim liên kết hoặc câu hỏi tại `pg`/`y`, bấm thì mở liên kết. Tối thiểu phải hiện được dữ liệu cũ; cho GV thêm mới (T02 đầy đủ) có thể làm sau.
  - Không cần đổi schema.

**Đã sửa (Sửa chung L+N, 21/12) → ngang.**
- Đọc lại db cũ (chỉ đọc) ngày 21/12: vẫn đúng 2 tài liệu `lmwytdzu2` {kind:'link', pg:5, y:8, work:'u1.1.3'} và `lmwytl4aa` {kind:'link', pg:16, y:8}. Bản cũ vẽ ghim ở `left:95%; top:y%`, trang `pg` = trang `n` của bản mới (cùng 98 trang).
- **L** `tang0/dau-doc/modules/classroom.js`: đăng ký `quiz/` (onSnapshot), `T0.classroom.pageAdds(page)`, `safeUrl`, `saveLink`, `removeAdd`, sự kiện `t0:pageadds`. Đọc đúng dạng cũ: `kind:'link'` → liên kết; id `x…` có `qs` → bộ câu hỏi thêm (chỉ hiện, chấm tại chỗ); `{deleted:true}` và tài liệu ghi đè khối có sẵn (không có `pg`) bị bỏ qua. Ghi mới cũng theo dạng cũ (id `l<base36>`, xoá = `{deleted:true}`), nên bản cũ vẫn đọc được. Không có db thì lưu ở trình duyệt.
- **N** `tang0/dau-doc/modes/pin.js`: ghim nét đứt ở x 95 %, y = `y`; chạm ghim mở bong bóng có tên, tên miền và nút "Mở liên kết" là `<a target="_blank" rel="noopener noreferrer">`, chỉ khi URL là http/https (URL khác: hiện cảnh báo, không có liên kết). GV có nút 🔗+ trên thanh (chọn trang, tên, đường dẫn, vị trí dọc) và Sửa/Xoá trong bong bóng.
- Phép thử `tang0/dau-doc/_thu/sua/thu-T02b.js` (db giả lập có đúng 2 tài liệu như bản cũ + 3 tài liệu kiểm biên), ở 390 và 1280: **42/42 đạt**. Đo được: ghim tr.5 và tr.16 ở `top:8%`, nằm trong trang; bấm mở thẻ mới đúng `https://youtu.be/…`, `window.opener === null`; URL `javascript:` không thành liên kết; học sinh không thấy nút GV; GV thêm (chặn `ftp://`), sửa (giữ `pg`, `y`, `work`), xoá (ghi `{deleted:true}`, ghim biến mất); học sinh không ghi gì vào db; 0 lỗi, 0 tràn ngang.
- Hồi quy: `hoi-quy.js` Kimyo 8, Fizika 8 so với `_moi` và `_goc`: **TỤT 0**; Adabiyot 5 0 lỗi, 0 tràn. `lan2-p2.js`, `lan2-ru.js` cho đúng số đo như trên (giọng Nga 14,55 s, 1.007/1.072 ký tự Kirin, 0 lỗi).

## Mục P2
- **Đã thành ngang:** B02, ô bỏ trống không còn bị tô đỏ (`short_answer`).
- **Còn lại:**

| Chủ | Mục |
|---|---|
| N | B04 bảng trên trang chưa đồng bộ với bài; B11 ô dòng kẻ ở 390 cần 2 bước; T02 GV thêm **bộ câu hỏi** mới vào trang (thêm/sửa/xoá liên kết đã có từ T02b) |
| A (schema) | B10 tr.14 gộp 9 chỗ trống thành 1 ô |
| L | G12 thiếu nhãn "giọng máy · bản dịch chưa duyệt" (đo lại: chưa có); B13 tiến độ chưa tính câu mở; B07/B08 quiz phải bấm Kiểm tra |
| `lesson.js`/`reading.js` | G10, L07, L09, L10 |

## Kiểm thêm ở lần 2
- **Giọng Nga:** clip `u1_p1#5` phát file `audio_ru/ru_1.mp3` từ 14,55 s (sau 2,5 s ở 16,94 s), không dùng giọng trình duyệt. Ngăn dịch ở ru có chữ Kirin: 1.007 ký tự ở 390, 1.072 ở 1280.
- **`hoi-quy.js`:**
  - 0 lỗi, 0 khung chưa hỗ trợ, 0 tràn ngang.
  - Video truyện có 37 nút.
  - Ba chế độ: trang, Bài học (11.233 ký tự), Đọc văn (11.164 ký tự).
- **Hồi quy Kimyo 8 và Fizika 8:** TỤT 0.

## Tổng (ước tính, vì CSV lần 1 đã mất)
Lần 1: 21 ngang · 14 hơn · 14 kém · 4 thiếu. Lần 2 (đo đầu): ≈ 27 ngang · 14 hơn · 10 kém · 2 thiếu, P1 = 1 (T02b). **Lần 2 sau sửa T02b: ≈ 28 ngang · 14 hơn · 11 kém · 1 thiếu.** T02b thành ngang; T02 (GV thêm bộ câu hỏi mới) chuyển từ thiếu sang kém; mục thiếu còn lại là G10, không thuộc nhóm Robo hay ngôn ngữ. **P0 = 0, P1 = 0, P2 = 12.**

## Gói phát hành (đã sinh lại sau sửa T02b, thẻ duyệt `duyet/adabiyot5` đã tạo, CHƯA publish)
`phat-hanh/adabiyot5/`:
- `<title>Adabiyot 5 · Sách số</title>`, `assetBase=''`, capabilities như Kimyo 8.
- Trang 3,7 MB, cộng 13 file `audio_ru` 72 MB, tổng **75,9 MB, 2 lượt**: 56,4 MB và 19,5 MB.
- 335 file cũ giữ nguyên. Đã kiểm `audio/ru/u10_p1_0.mp3` và `audio/vi/u1_p1_0.mp3` có trên server.
- Đã chạy lại `dong-goi.py adabiyot5 "Adabiyot 5 · Sách số"` sau khi sửa T02b: trang mới có `pageAdds`, title, `assetBase` và capabilities không đổi (quy tắc `quiz` đọc view, ghi admin như bản cũ); 13 file mới, 335 file giữ nguyên, 2 lượt 56,4 + 19,5 MB.
