# Parity lần 2 – Informatika 5 (dd2, 21/12/2026)

**Kết luận: ĐẠT.** 0 P0, 0 P1, 0 P2 còn mở. Nhóm Robo và nhóm ngôn ngữ không có mục "thiếu".

## Cách đo
- Dựng tầng 0 sau đợt sửa chung R·L·N. `book.json` có 301 clip giọng Nga, phủ cả 301 cảnh video (tổng 760 clip).
- Bản cũ: mã của artifact 1bQZ8X7rrS8mNcy1usxUrm, lưu ở `_cu/index.html`.
- Playwright ở 390×844 và 1280×800, thiết lập mặc định, AI giả lập. Bộ thử `_thu/sua/thu-{L,N,R}.js`, `hoi-quy.js`, `doi-dang/_cong-cu/lan2-ru.js`.

## Mục P0/P1 của lần 1
| Mục | Lần 2 | Đo được |
|---|---|---|
| D01 (P1) demo không tự chạy khi mở từ ghim | **ngang** | Mở từ ghim thì demo chạy ngay: nút hiện "❚❚ Dừng", phụ đề bước 1 đã hiện. Mất 1 bước, bằng bản cũ. |
| T01 (P1) GV thay demo bằng video | **ngang** | GV thấy nút "🎬 Thay bằng video" (db `media/<id>`, dùng chung form với `scene_player`). Học sinh không thấy nút. |

## Mục P2 của lần 1
- **L08** phụ đề và tiêu đề demo: **ngang**. Phụ đề song ngữ uz và vi ("Sichqonchani harakatlantiring… / Di chuyển chuột…").
- **B08** kết quả lớp cũ: bản cũ không ghi `res/` (chỉ có `media/`, hiện trống), nên không có kết quả nào bị mất. Phát hành vào chính URL cũ là đủ.

## Kiểm thêm ở lần 2
- **Giọng Nga:** clip `i5-s1` phát file `audio_ru/ru_1.mp3` từ 17,34 s (sau 2,5 s đến 19,70 s), không dùng giọng trình duyệt.
  - Ngăn dịch ở ru có chữ Kirin: 1.182 ký tự ở 390, 2.808 ở 1280.
  - Video có tiêu đề và phụ đề Nga. Robo ở ru có chữ Nga.
- **`hoi-quy.js`:**
  - 0 lỗi, 0 khung chưa hỗ trợ, 0 tràn ngang.
  - Video có 16 nút; demo "Các nút chuột" có 6 nút.
  - Robo có 3 thẻ và 4 chip. Hướng dẫn có 5 thẻ, trong đó có "Gõ đáp án thế nào?".
- **Hồi quy Kimyo 8 và Fizika 8:** TỤT 0.

## Tổng (ước tính, vì CSV lần 1 đã mất)
Lần 1: 52 ngang · 11 hơn · 3 kém · 1 thiếu. **Lần 2: ≈ 56 ngang · 11 hơn · 0 kém · 0 thiếu.** B08 thành ngang khi phát hành vào URL cũ.

## Gói phát hành (chưa publish)
`phat-hanh/informatika5/`:
- `<title>Informatika 5 · Trang gốc</title>`, `assetBase=''`, capabilities như Kimyo 8.
- Trang 3,5 MB, cộng 5 file `audio_ru` 25,3 MB, tổng **28,8 MB, 1 lượt**.
- 179 file cũ giữ nguyên. Đã kiểm `audio_vi/vi_3.mp3` có trên server.
