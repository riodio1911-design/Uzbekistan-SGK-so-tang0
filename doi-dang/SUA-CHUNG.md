# Đợt sửa chung sau Parity 5 cuốn (22/11/2026) — tầng 0 v0.12.0-nhap

Nguồn: `doi-dang/<cuon>/BAO-CAO.md` + `bang-doi-dang.csv` của matematika5, informatika5, adabiyot5, biologiya5, tabiiy5 (mã mục giữ nguyên, tiền tố cuốn: M5/I5/A5/B5/T5). Kimyo 8 và Fizika 8 đã phát hành — KHÔNG được làm hỏng (chạy lại chay.sh của hai cuốn này trước khi báo xong).

## Quyền sở hữu file (mở rộng so với HUONG-DAN.md)
| Agent | Được ghi |
|---|---|
| R – Robo | `components/tutor/*`, `$T/gia-su/prompts.json` |
| L – lõi, ngôn ngữ, trình phát, mô phỏng, lớp học | `core.js`, `index.html`, `build.py`, `components/sim/*` (scene_player, screen_demo, legacy_embed, định dạng số…), `components/ex/*`, `components/text/*`, `modules/classroom.js`, `modules/migrate.js` |
| N – điều hướng, bài học, đọc, vở | `modes/pin.js`, `modes/lesson.js`, `modes/reading.js`, `components/blocks.js` |
Cần file của người khác → ghi `$T/dau-doc/YEU-CAU.md` (mục "→ R/L/N", kèm hợp đồng hàm/sự kiện). Mỗi agent đọc YEU-CAU.md ở mỗi mốc. Schema/book.json: chỉ ghi yêu cầu "→ A (schema)".

## Hợp đồng chung (đặt trước để làm song song)
- `T0.emit('t0:route', {page, lesson, unit, from})` — N phát khi người học sang trang/bài khác (R dùng cho bong bóng Robo T5 R07).
- `T0.media.rate` / `T0.media.setRate(r)` + `T0.media.voiceSource` ('file'|'browser') + `T0.ui.speechControls()` → phần tử điều khiển tốc độ/nguồn giọng (L làm; N gắn vào thanh trên/ngăn dịch).
- `T0.media.queue(items, {onItem})` phát lần lượt nhiều clip/câu + `T0.ui.miniPlayer()` (L làm; N dùng cho "Nghe cả trang/trải trang").
- `T0.store.autosave(key, getValue)` + sự kiện 't0:autosaved' (L làm, A5 B12; ex renderer tự lưu nháp).
- `T0.classroom.editBlock(blockOrExId)` và `T0.classroom.canEdit()` (L làm editor giáo viên A5/B5 T01; N thêm nút ✎ trong blocks.js/pin.js khi canEdit và cờ teacher_content_edit).
- `T0.renderSim(el, sim, {autoplay:true})` — N truyền khi mở từ ghim; screen_demo tự chạy (I5 D01).

## Danh sách (P0, P1 bắt buộc; P2 làm nếu còn thời gian, ưu tiên mục rẻ)
### L
- T5 L06 (P0): `T0.media.play` tua sai lần đầu — chỉ tua sau `loadedmetadata`.
- B5 L06 / T5 A03 (P1): tốc độ đọc + nguồn giọng (hợp đồng trên), áp cả scene_player.
- B5 V01 (P1): trình phát video: CC bật/tắt, tốc độ, toàn màn hình, thời lượng.
- A5 B12 (P1): tự lưu bài làm (không mất khi tải lại).
- T5 W06 (P1): xuất bài làm vở (capability downloads nếu có, không thì tải file JSON/HTML) — nút do N gắn, hàm `T0.classroom.exportWork()` do L làm.
- T5 A02 (P1): queue + mini player (hợp đồng trên).
- I5 D01 (P1): screen_demo autoplay; I5 T01 (P1): giáo viên thay demo bằng video (dùng lại sp-form của scene_player, db `media/<id>`, cờ teacher_media_replace); I5 L08 (P2): phụ đề/tiêu đề song ngữ bằng T0.ui.bi.
- T5 L07 (P1): legacy_embed song ngữ theo T0.shownLangs; T5 M05 (P2): ẩn nhãn "Mã cũ (tạm)" với học sinh.
- A5 T01 / B5 T01 (P1): editor giáo viên: sửa câu hỏi/đáp án/gợi ý, ẩn/hiện khối, lưu db `edit/<id>` (quy tắc db đã có), áp khi tải.
- P2 rẻ: M5 M01 số "325 146" (khoảng trắng hẹp theo lang), M5 V07 ẩn "Thay video" khi cờ tắt, M5 W07 chip điểm thang 10 + 2 bộ, M5/A5 B02 ô bỏ trống không tô đỏ, T5 L08 thẻ phân loại song ngữ, B5 G11 tiêu đề lặp/lộ mã, A5 nhãn "giọng máy · bản dịch chưa duyệt".
### N
- T5 L04 (P0): ngăn dịch trống / ghim hiện mã thô — đọc `media.clips[ref][lang].text_path`, hiện uz+vi(+ru) kèm Nghe.
- A5 L02 (P1): chạm dòng → phát + hiện bản dịch của đúng dòng (ở 1280 không mở nhầm trang trái).
- A5 A01 / T5 A02 (P1): "Nghe cả trang/trải trang" + mini player (dùng hợp đồng L).
- A5 B01 (P1): 236 câu hỏi trên trang chạm mở ô trả lời + nhận xét AI (như bản cũ).
- A5 B02 (P1): Bài học truyền `ai_context` gồm văn bản tác phẩm (như reading.js).
- M5 W02 (P1): ô vở: Enter/đổi ô tự chấm (1280); ở 390 Enter lưu và sang ô sau, không dồn chữ.
- M5 W04 (P1): nút "‹ Về sách giáo khoa" trong vở, nhớ trang.
- T5 R07 (P1, phần N): phát `t0:route`.
- T5 M03 (P1): tiêu đề mô phỏng bằng tên thật (không mã); T5 M04 (P1): mở hoạt động từ ghim có hướng dẫn + Nghe.
- T5 W04 (P1): bút/marker/tẩy vẽ trên trang vở (cờ ink_on_page), lưu theo trang.
- B5 L01 (P1): lớp Bài học hiện song ngữ theo T0.shownLangs (UZ+VI khi dual).
- B5 G07 (P1): `#l5` mở đúng bài; Bài học ghi hash chia sẻ được. B5 B07 (P1): dấu ✓ tiến độ sau quiz. B5 A03 (P1): màn thuật ngữ (glossary).
- I5 D01 (phần N): truyền autoplay khi mở demo từ ghim. A5/B5 T01 (phần N): nút ✎ gọi T0.classroom.editBlock.
- P2 rẻ: M5 W06 mục lục vở 52 bộ, M5 W05 nhận `#w5`, T5 L09 nhãn ghim, T5 G02 trang vừa khung, T5 W03 nút Kiểm tra lớp trang vở, A5 bảng điền đồng bộ, B5 G03/G04 trang chủ & giới thiệu chương có Nghe.
### R
- T5 R07 (P1): bong bóng Robo khi sang bài mới (nghe `t0:route`).
- A5 B02 (P1, phần R): mẫu lời nhắc nhận xét có `{{context}}` văn bản tác phẩm, giữ kiem-tra-loi-nhac.py đạt.
- P2: R05/R06/R12 Hướng dẫn đủ 6 thẻ, lấy thẻ "Gõ đáp án thế nào?" từ dữ liệu cuốn; R08 nhập khóa cũ `robo:tasks`; R09 lối tắt "Robo đố nhanh" trong bài.
