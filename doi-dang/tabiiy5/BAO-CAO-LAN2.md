# Parity lần 2 – Tabiiy 5 (dd2, 21/12/2026)

**Kết luận: ĐẠT.** Không còn P0 hay P1. Nhóm Robo và nhóm ngôn ngữ không có mục "thiếu". Còn 5 mục P2.

## Cách đo
- Dựng tầng 0 sau đợt sửa chung R·L·N. `book.json` có 136 clip giọng Nga trong tổng 281 clip; các clip còn lại dùng `audio2/*-ru.mp3` của bản cũ.
- Bản cũ: mã của artifact MGvL84TKgp3AJe1vno1E5q, lưu ở `_cu/index.html`.
- Playwright ở 390×844 và 1280×800, thiết lập mặc định, AI giả lập. Bộ thử `_thu/sua/thu-{L,N,R}.js`, `hoi-quy.js`, `doi-dang/_cong-cu/lan2-ru.js`.
- L06 thử với máy chủ không hỗ trợ Range, đúng tình huống gây lỗi.

## Mục P0/P1 của lần 1
| Mục | Lần 2 | Đo được |
|---|---|---|
| L04 (P0) ngăn dịch trống, ghim mã thô | **ngang** | Ngăn dịch tr.11 có 2 đoạn clip (390) và 3 đoạn (1280) kèm Nghe. Nhãn ghim là chữ thật ("Tinglash · Nghe · Hoa gồm…"). Chạm ghim thì hiện bong bóng chữ. Ở ru, ngăn có chữ Kirin (385 ký tự ở 390, 1118 ở 1280). |
| L06 (P0) lần chạm đầu phát sai đoạn | **ngang** | Lần chạm đầu bắt đầu ở 27,48 s rồi chạy tiếp (đúng `start` 27,34 s); trước đây bắt đầu từ 0 s. |
| R07 (P1) bong bóng Robo khi sang bài | **ngang** | Sang tr.11 thì bong bóng hiện "1.1. Hoa – Hoa có cấu tạo như thế nào?" kèm Đố nhanh, Hỏi đáp, Nhắc bài tập. Sự kiện `t0:route` 11:l11←8. |
| L07 (P1) mô phỏng nhúng chỉ có tiếng Việt | **ngang** | `S.text='both'`, hiện kèm bản gốc uz. |
| M03 (P1) tiêu đề mã thô | **ngang** | `lab13` hiện tiêu đề "Hạt nảy mầm cần những điều kiện gì?". |
| M04 (P1) mất hướng dẫn và nút Nghe | **ngang** | Có khung "📋 Hướng dẫn" và nút Nghe, cả `lab13` và `key11`. |
| A02 (P1) nghe cả trải trang và thanh phát mini | **ngang** | Nút 🎧 mở thanh phát mini "1 / 2" (390) và "1 / 3" (1280), tô đoạn đang đọc. Bấm lại thì thanh phát mất. |
| A03 (P1) tốc độ đọc | **ngang** | Thanh phát mini có chọn tốc độ. Trình phát video có tốc độ và nguồn giọng. |
| W04 (P1) bút trên trang vở | **ngang** | Bút, bút dạ, tẩy, 4 màu. Nét vẽ lưu theo trang (390: `pen:9`, `marker:2`; 1280: trang phải `ink:wb:3`) và còn sau khi tải lại. |
| W06 (P1) xuất bài làm | **ngang** | Nút xuất có trên thanh. Xuất ra `tabiiy5-bai-lam-….html` qua capability `downloads`. |

## Mục P2 của lần 1
- **Đã thành ngang:** R06 (Hướng dẫn 6 thẻ), R08 (nhập `robo:tasks` cũ), L09 (nhãn ghim), M05 (học sinh không thấy nhãn "Mã cũ").
- **Còn kém (P2):**
  - L05 (L): giọng đọc không chọn riêng;
  - V02 (L, `scene_player.js`);
  - G02 (N, `pin.js`): trang chưa vừa khung;
  - W03 (N, `pin.js`): chưa có nút Kiểm tra lớp trang vở; nút ✓ chung đã có;
  - L08 (L, `components/ex/*`): thẻ phân loại chưa song ngữ.

## Kiểm thêm ở lần 2
- **Giọng Nga:** clip `v1-s1` phát file `audio_ru/ru_1.mp3` từ 9,97 s (sau 2,5 s đến 12,36 s), không dùng giọng trình duyệt. Video hiện phụ đề Nga ("Все ли растения цветут?").
- **`hoi-quy.js`:** 0 lỗi, 0 khung chưa hỗ trợ, 0 tràn ngang. Chế độ Bài học có 9.249 ký tự.
- **Hồi quy Kimyo 8 và Fizika 8:** TỤT 0.

## Tổng (ước tính, vì CSV lần 1 đã mất)
Lần 1: 24 ngang · 8 hơn · 16 kém · 4 thiếu. **Lần 2: ≈ 39 ngang · 8 hơn · 5 kém · 0 thiếu.** P0 = 0, P1 = 0, P2 = 5.

## Gói phát hành (chưa publish)
`phat-hanh/tabiiy5/`:
- `<title>Tabiiy fanlar 5 · Trang gốc</title>`, `assetBase=''`.
- Capabilities như Kimyo 8, **thêm `downloads`** vì bản cũ có dùng và cờ `workbook_export` cần nó.
- Trang 2,8 MB, cộng 3 file `audio_ru` 15,8 MB, tổng **18,6 MB, 1 lượt**. 449 file cũ giữ nguyên.
- db cũ `media` trống, không có dữ liệu cần chuyển.
