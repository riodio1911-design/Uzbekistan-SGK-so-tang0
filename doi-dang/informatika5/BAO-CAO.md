# Parity lần 1 – informatika5 (khôi phục từ Phòng điều phối, bản cắt ≤ 6000 ký tự)

Parity lần 1: 52 ngang · 11 hơn · 3 kém · 1 thiếu · đã sửa 2/2 lỗi P0/P1

## Lỗi P0/P1

- **D01** (P1, L+N): Demo màn hình không tự chạy khi mở từ ghim
- **T01** (P1, L): Giáo viên không thay được demo bằng video thật

## Báo cáo gốc (cắt)

# Đối đẳng Informatika 5 (bản cũ 1bQZ8… ↔ dist/informatika5)

Danh mục lấy từ mã đang chạy của bản cũ. Engine này khác Kimyo và Fizika: có demo màn hình (81 demo, 9 sân khấu, 1.426 bước), video cảnh (301 cảnh, 6 loại), hoạt động order/sort/sheet và Robo. Đã bấm thật cả hai bản ở 390×844 và 1280×800, thiết lập mặc định, AI giả lập. Ảnh: 217 tấm trong `_anh/`.

**67 tính năng: 52 ngang · 11 hơn · 3 kém · 1 thiếu. Không có P0.** Robo và ngôn ngữ không có mục "thiếu".

## Số đo
- **Quét toàn bộ bản mới:** 252/252 bài, 301/301 cảnh, 81/81 demo, 374/374 ghim khớp từng trang. 0 khung chưa hỗ trợ, 0 lỗi trang.
- **9 sân khấu demo:** phần tử, con trỏ và bước sau 6 s khớp bản cũ.
- **Robo:** 14/14 ngang hoặc hơn.
- **MP3 vi khi mở video ở mặc định:** phát ở cả hai bản.
- **Bảng tính:** kết quả bằng nhau (16 và 32).
- **Video ở 1280:** nút nằm trong màn hình.
- **Cờ `features`:** cả 14 cờ có phép thử. `results_to_db` mới thử giao diện.

## Cần sửa
- **P1 – D01 · L · `components/sim/screen_demo.js`** (hoặc N · `modes/pin.js` truyền autoplay). Demo không tự chạy: phải bấm thêm "▶ Phát", tức 2 bước so với 1 bước ở bản cũ, lặp lại ở 81 demo. ~0,1 ngày.
- **P1 – T01 · L · `components/sim/screen_demo.js`.** Giáo viên không thay được demo bằng video thật (bản cũ có form link/tệp, db `media/<id>`). Cách sửa: dùng lại sp-vm/sp-form của `scene_player.js`. Cờ: `teacher_media_replace`. ~0,4 ngày.
- **P2 – L08 · L · `components/sim/screen_demo.js`.** Phụ đề và tiêu đề demo chỉ có vi dù UZ đang bật (`T0.t`). Cách sửa: dùng `T0.ui.bi`. ~0,2 ngày.
- **B08** kết quả cũ: xử lý khi phát hành vào URL cũ, không chặn.
- Không có yêu cầu cho R hay schema.

## Bản mới hơn
- Mục lục 37 mục (bản cũ 8).
- Ngăn dịch giữ hai trang, kèm danh sách ghim.
- Trắc nghiệm 7 bước (bản cũ 11).
- Kéo thả.
- Video có chấm cảnh, giáo viên thay được video.
- Giao bài, kết quả lớp.
- Đổi chế độ tối bằng tay; phóng to.

## Chưa thử với dịch vụ thật
- Tool AI.
- db `media` và kết quả lớp.
- Chỉ có `vi_1` và `vi_2` làm mẫu âm thanh.

Chạy lại: `_cong-cu/chay.sh` (`BUILD=1` để dựng lại `dist` trước).
