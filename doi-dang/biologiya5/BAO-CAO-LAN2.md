# Parity lần 2 – Biologiya 5 (dd2, 21/12/2026)

**Kết luận: ĐẠT.** Không còn P0 hay P1. Nhóm Robo và nhóm ngôn ngữ không có mục "thiếu": L06 trước đây "thiếu", nay đã ngang. Còn 6 mục P2.

## Cách đo
- Dựng tầng 0 sau đợt sửa chung R·L·N. `book.json` có 213 clip giọng Nga, phủ cả 213 cảnh. Trong đó 8 file `audio_ru` là file mới; 18 file `audio/l*-ru.mp3` có sẵn ở bản cũ.
- Bản cũ: mã của artifact D8AdZybRQoSnEg7s1L1XBB, lưu ở `_cu/index.html`.
- Playwright ở 390×844 và 1280×800, thiết lập mặc định, AI giả lập.
- Bộ thử: `_thu/sua/thu-{L,N,R}.js`, `hoi-quy.js`, `doi-dang/_cong-cu/lan2-ru.js`, `lan2-p2.js`.

## Mục P1 của lần 1
| Mục | Lần 2 | Đo được |
|---|---|---|
| L06 tốc độ đọc và nguồn giọng | **ngang** | Có chọn tốc độ và nguồn giọng ("Yozilgan ovoz · Giọng thu" hoặc giọng trình duyệt). Đổi được sang `browser`. |
| V01 trình phát video | **ngang** | Có CC, tốc độ, toàn màn hình, thời lượng "0:01 / 2:07". Ở 1,5× thì "0:00 / 1:40". Tắt CC thì phụ đề ẩn. Không tràn ở 390 và 1280. |
| L01 Bài học song ngữ | **ngang** | Hiện cả UZ và VI theo `T0.dual`: 35 dòng gốc. |
| G07 `#l5` và hash Bài học | **ngang** | `#l5` mở đúng bài 5 ("Khái quát về các sinh vật sống"), hash giữ nguyên. |
| B07 dấu ✓ tiến độ | **ngang** | Làm xong bài thì danh sách hiện "✓ 5 · …". |
| A03 màn thuật ngữ | **ngang** | Có 35 mục; tìm "hujayra" ra 3 mục. |
| T01 GV ẩn/hiện khối, sửa câu hỏi | **ngang** | GV thấy 14 nút ✎ trong bài. Khối bị ẩn thì học sinh không thấy, GV thấy mờ. Bản sửa lưu ở db `edit/<id>` và áp lại khi tải trang. |

## Mục P2 của lần 1
- **Đã thành ngang:**
  - G11: tiêu đề "Biologiya · 5-sinf · Sinh học · Lớp 5", không lặp số lớp, không lộ mã sách.
  - A02: có nút 🎧 Nghe cả trang và thanh phát mini.
  - R05: Hướng dẫn có 6 thẻ.
  - R09: Bài học có nút "🤖 Đố nhanh".
- **Còn kém (P2):**
  - G03 trang chủ và G04 giới thiệu chương chưa có nút Nghe (N, `modes/lesson.js`);
  - V02 thư viện video (N, `lesson.js`);
  - L05 chưa chọn riêng giọng đọc (L, `core.js`);
  - V04 cảnh tĩnh, chưa hiện dần theo lời (L, `scene_player.js`/`_hoa_ly_kit.js`);
  - T03 trang tổng hợp cho GV (L, `classroom.js`).

## Kiểm thêm ở lần 2
- **Giọng Nga:** clip `c1_1-s0` phát file `audio_ru/ru_3.mp3`, tua đúng 437,16 s (sau 2,5 s ở 439,52 s), không dùng giọng trình duyệt.
  - Ngăn dịch ở ru có chữ Kirin: 1.696 ký tự ở 390, 3.458 ở 1280.
  - Video có tiêu đề Nga "Биология – наука о жизни".
- **`hoi-quy.js`:**
  - 0 lỗi, 0 khung chưa hỗ trợ, 0 tràn ngang.
  - Hình có 19 nút. Bài học có 16.245 ký tự.
- **Hồi quy Kimyo 8 và Fizika 8:** TỤT 0.

## Tổng (ước tính, vì CSV lần 1 đã mất)
Lần 1: 30 ngang · 7 hơn · 10 kém · 7 thiếu. **Lần 2: ≈ 41 ngang · 7 hơn · 4 kém · 2 thiếu.** Hai mục thiếu là V02 thư viện video và T03 trang tổng hợp GV, đều P2 và không thuộc nhóm Robo hay ngôn ngữ. P0 = 0, P1 = 0, P2 = 6.

## Gói phát hành (chưa publish)
`phat-hanh/biologiya5/`:
- `<title>Biologiya 5 · Sách số</title>`, `assetBase=''`, capabilities như Kimyo 8.
- Trang 4,3 MB, cộng 8 file `audio_ru` 42 MB, tổng **46,3 MB, 1 lượt**. 243 file cũ giữ nguyên.
- db cũ `edit` trống, không có dữ liệu cần chuyển.
