# Parity lần 1 – adabiyot5 (khôi phục từ Phòng điều phối, bản cắt ≤ 6000 ký tự)

Parity lần 1: 21 ngang · 14 hơn · 14 kém · 4 thiếu · đã sửa 6/6 lỗi P0/P1

## Lỗi P0/P1

- **L02** (P1, N): Chạm dòng chỉ phát âm, không hiện bản dịch
- **A01** (P1, N+L): Thiếu "Nghe cả trang"
- **B01** (P1, N): 236 câu hỏi trên trang chạm không có tác dụng
- **B12** (P1, L): Không tự lưu bài làm
- **B02** (P1, N+R): Nhận xét AI không kèm văn bản tác phẩm
- **T01** (P1, L+N): Giáo viên chưa sửa được câu hỏi

## Báo cáo gốc (cắt)

# Đối đẳng Adabiyot 5 (fix/adabiyot5 ↔ dist/adabiyot5)

Danh mục lấy từ mã cũ đang chạy. Bấm thật hai bản ở 390/1280, mặc định, AI giả lập: 43 kịch bản, 176 lượt, 0 lỗi trang (ảnh `_anh/`; ảnh/audio mẫu chỉ tr.3–14).

**53 tính năng: 21 ngang · 14 hơn · 14 kém · 4 thiếu. 0 P0, 6 P1, 12 P2.** 15/15 cờ `features` có phép thử. Robo và ngôn ngữ không có "thiếu". **CHƯA ĐẠT.** Quét: 124/124 bài, 39 phim/1.063 cảnh, 98 trang, 0 khung chưa hỗ trợ.

## P1 cần sửa
**N – `modes/pin.js`**
- **L02** Chạm dòng chỉ phát âm, không hiện bản dịch. Muốn xem phải mở ☰ (thêm 1 bước); ở 1280 ngăn mở trang trái, không phải dòng vừa chạm. Cần thêm bong bóng uz+vi.
- **A01** Không có "Nghe cả trang". Đường vòng qua Đọc văn mất 3 bước và phát nhầm bài 1.
- **B01** Bản cũ có 236 câu hỏi trên trang, chạm là mở ô trả lời và nút AI. Bản mới chạm vào không có tác dụng (thiếu).

**L – `core.js` (+ `modes/lesson.js`)**
- **B12** Không tự lưu: gõ rồi tải lại là mất nếu chưa bấm "Lưu".
- **B02** Nhận xét AI trong Bài học gửi lời nhắc 467 ký tự, không kèm văn bản tác phẩm (bản cũ 4.003 ký tự có bài thơ). Cần truyền `ai_context` như `reading.js`. Lời nhắc thuộc R.

**L/classroom + A (schema)**
- **T01** Không có giao diện để GV sửa câu hỏi nhanh, dù cờ `teacher_content_edit` đang bật và 29 bài có `teacher_editable`.

## P2
- **N:** B04 bảng trên trang không đồng bộ với bảng trong bài; B11 ở 390 ô dòng kẻ cần 2 bước; T02 GV không thêm được câu hỏi hay liên kết vào trang.
- **A (schema):** B10 tr.14 gộp 9 chỗ trống thành 1 ô.
- **L:** G12 thiếu ghi chú "giọng máy / bản dịch chưa duyệt"; B13 tiến độ không tính câu mở; B07/B08 quiz phải bấm "Kiểm tra" (thêm 1 bước).
- **Chưa có chủ** (`lesson.js`, `reading.js`): G10 nhảy tới tác phẩm; L07 chạm dòng vi để nghe; L09 chú giải thiếu uz/ru; L10 sổ từ cần 2 bước.

**Hơn:** ảnh trang gốc, phóng to, ngăn dịch cả trang, 3 chế độ, tốc độ đọc, ghi âm micro, Oqilbek (gợi ý, bong bóng, hướng dẫn), giao bài/kết quả lớp. Chưa thử dịch vụ thật (db, AI thật).
