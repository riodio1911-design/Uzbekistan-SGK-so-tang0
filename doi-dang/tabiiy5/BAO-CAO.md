# Parity lần 1 – tabiiy5 (khôi phục từ Phòng điều phối, bản cắt ≤ 6000 ký tự)

Parity lần 1: 24 ngang · 8 hơn · 16 kém · 4 thiếu · đã sửa 10/10 lỗi P0/P1

## Lỗi P0/P1

- **L04** (P0, N): Ngăn dịch trống, ghim hiện mã thô
- **L06** (P0, L): Lần chạm audio đầu phát sai đoạn
- **R07** (P1, R+N): Robo không hiện bong bóng khi sang bài mới
- **L07** (P1, L): 25 mô phỏng nhúng chỉ có tiếng Việt
- **M03** (P1, N): Hộp mô phỏng mang tiêu đề mã thô
- **M04** (P1, N): Mở hoạt động từ ghim mất hướng dẫn và nút Nghe
- **A02** (P1, N+L): Thiếu nghe cả trải trang + thanh phát mini
- **A03** (P1, L): Thiếu chỉnh tốc độ đọc
- **W04** (P1, N): Thiếu bút/marker/tẩy trên trang vở
- **W06** (P1, L+N): Thiếu xuất bài làm vở

## Báo cáo gốc (cắt)

# Đối đẳng Tabiiy 5 (fix/tabiiy5 ↔ dist/tabiiy5)

Danh mục lấy từ mã cũ đang chạy. Đã bấm thật cả hai bản ở 390×844 và 1280×800, thiết lập mặc định, AI giả lập. Có 343 ảnh trong `_anh/`.

**Kết quả: 52 tính năng gồm 24 ngang, 8 hơn, 16 kém, 4 thiếu. P0 = 2, P1 = 8, P2 = 10.** Chưa đạt.

Quét toàn bộ: 51/51 hoạt động và 26/26 video vẽ được. Không có khung chưa hỗ trợ, không có lỗi trang. Cả 17 cờ features đang bật đều có phép thử.

## P0
- **L04 – Ngăn dịch trống:** trang nào cũng báo "chưa có bản dịch", ghim chỉ hiện mã thô `l11-b0`. Bản cũ hiện uz + VI + RU kèm nút Nghe. Dữ liệu có sẵn ở `clips[].text_path`. Sửa: **N** `modes/pin.js`.
- **L06 – Lần chạm audio đầu tiên phát sai đoạn:** bắt đầu từ 0 s thay vì 27,34 s. Sửa: **L** `core.js` (`T0.media.play`: chỉ tua khi đã có `loadedmetadata`).

## P1
- **R07 – Robo không hiện bong bóng khi sang bài mới.** Sửa: **R** `robo.js` và **N** `pin.js`.
- **L07 – 25 mô phỏng nhúng chỉ có tiếng Việt.** Sửa: `legacy_embed.js`.
- **M03 – Tiêu đề hộp là mã thô** (ví dụ `lab13`). Sửa: **N** `pin.js`.
- **M04 – Mất hướng dẫn và nút Nghe của hoạt động** (phải thêm 2 bước). Sửa: **N** `pin.js` và `blocks.js`.
- **A02 – Thiếu nghe cả trải trang và thanh phát mini** (cờ `page_audio_queue`). Sửa: **N** `pin.js` và **L** `core.js`.
- **A03 – Thiếu chỉnh tốc độ** (cờ `speech_rate`). Sửa: **L** `core.js` và `scene_player.js`.
- **W04 – Thiếu bút/marker trên trang vở** (cờ `ink_on_page`). Sửa: **N** `pin.js`.
- **W06 – Thiếu xuất bài làm vở** (cờ `workbook_export`). Sửa: **L** `core.js` và `lesson.js`.

## P2
- **R** `robo.js`: R06, R08.
- **L**: L05, V02.
- **N** `pin.js`: L09, G02, W03.
- `components/ex/*`: L08.
- `legacy_embed.js`: M05.

Không cần đổi schema.

## Phần nhúng `sim.legacy_embed`
Gồm 25 ACT và 88 cảnh video.
- **Ngang về chức năng:** số SVG và số nút tương đương bản cũ, bấm có phản hồi. Ở khung 390 còn vừa hơn bản cũ.
- **Còn kém:** các mục L07, M03, M04, M05; không lưu trạng thái; không có nút Nghe.
- **Đề xuất chuyển sang renderer gốc:** làm trước `sound_vibration`, `magnet_lab`, `germination_lab`, `figure_explorer`, sau đó 18 kind còn lại. Ước tính 6–8 ngày.

**Bản mới hơn ở:** chế độ Bài học, giao bài, kéo thả. **Chưa thử:** AI và db thật. Chạy lại bằng `_cong-cu/chay.sh`.
