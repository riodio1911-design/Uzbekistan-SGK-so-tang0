# Parity lần 1 – biologiya5 (khôi phục từ Phòng điều phối, bản cắt ≤ 6000 ký tự)

Parity lần 1: 30 ngang · 7 hơn · 10 kém · 7 thiếu · đã sửa 7/7 lỗi P0/P1

## Lỗi P0/P1

- **L06** (P1, L): Thiếu chỉnh tốc độ đọc và nguồn giọng
- **V01** (P1, L): Trình phát video thiếu CC, tốc độ, toàn màn hình, thời lượng
- **L01** (P1, N): Bài học chỉ hiện tiếng Việt dù bật UZ
- **G07** (P1, N): Link #l5 sai; Bài học không ghi hash
- **B07** (P1, N): Không có dấu ✓ tiến độ sau quiz
- **A03** (P1, N): Thiếu màn thuật ngữ
- **T01** (P1, L+N): Giáo viên không ẩn/hiện khối, sửa câu hỏi

## Báo cáo gốc (cắt)

# Đối đẳng Biologiya 5 (fix/biologiya5 ↔ dist/biologiya5)

Danh mục lấy từ mã đang chạy của bản cũ (engine riêng "gul:": trang in chữ sống + lớp bài học 13 loại khối, Speaker/Queue, Player SVG, khám phá hình, chế độ GV, Robo). Bấm thật cả hai bản ở 390×844 và 1280×800, mặc định (không `?lang=`), AI giả lập như nhau; ảnh trong `_anh/`.

**54 tính năng: 30 ngang · 7 hơn · 10 kém · 7 thiếu. 0 P0, 7 P1, 10 P2.** Cả 17 cờ `features` đều có phép thử (cột `co_features_duoc_thu`). Bốn cờ bật nhưng đầu đọc không dùng: `speech_rate`, `glossary_view`, `progress_tracking`, `teacher_content_edit`.

**Kết luận: CHƯA ĐẠT.** Không có P0, nhưng nhóm ngôn ngữ còn một mục "thiếu" (L06).

## Đo nổi bật
- Nội dung đủ: 173/173 bài tập, 213/213 cảnh, 83 hình / 400 điểm, Redi + kính hiển vi; ghim khớp bản cũ (1025 vùng chữ, 66 video, 83 hình, 18 quiz, 17 ghim tư duy). 0 khung chưa hỗ trợ, 0 lỗi trang.
- Robo, ghim trang, bài tập, lưu bài, thay video GV: ngang. Bản mới hơn ở: bản in VI, ngăn dịch, sắp thứ tự kéo thả, giao bài/kết quả lớp, nút chế độ tối.

## P1 cần sửa (theo file sở hữu)
- **L** `core.js`/`index.html`: L06 không có nút tốc độ / nguồn giọng.
- **L** `components/sim/scene_player.js`: V01 thiếu CC, tốc độ, toàn màn hình, thời lượng.
- **L** (giao `modes/lesson.js`): L01 lớp bài học không theo `T0.dual`; mặc định chỉ hiện tiếng Việt, trong khi bản cũ hiện UZ+VI.
- **N** `modes/pin.js` + `modes/lesson.js`: G07 `#l5` bị đổi thành `#p1`, lớp bài học không ghi hash. B07 không có dấu ✓ tiến độ. A03 không có màn thuật ngữ (35 mục).
- **Chưa có chủ** (`modules/classroom.js` + `components/blocks.js`, cần giao): T01 GV ẩn/hiện khối, sửa quiz, sửa câu gợi mở, sửa điểm hình.

## P2
- **N/lesson.js:** G03 trang chủ; G04 giới thiệu chương thiếu nút Nghe và thẻ các bài; A02 thiếu thanh nghe mini; V02 thư viện video.
- **L:** G11 tiêu đề lặp "· 5" và lộ mã sách; L05 giọng đọc không chọn riêng; V04 cảnh tĩnh, không hiện dần theo lời (`scene_player.js`, `_hoa_ly_kit.js`).
- **R:** R05 hướng dẫn 4 thẻ chung (cũ có 6); R09 không có lối tắt "Robo đố nhanh" trong bài.
- **Classroom:** T03 trang tổng hợp GV.

Chưa thử với dịch vụ thật: mp3 (không có cục bộ), db `edit/*`/kết quả lớp, tool AI. Chạy lại: `_cong-cu/chay.sh`.
