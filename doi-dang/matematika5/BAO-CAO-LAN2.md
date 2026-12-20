# Parity lần 2 – Matematika 5 (dd2, 21/12/2026)

**Kết luận: ĐẠT.** Không còn P0 hay P1. Nhóm Robo và nhóm ngôn ngữ không có mục "thiếu". Còn 2 mục P2.

## Cách đo
- Bản mới: `python3 -I build.py --book all` (tầng 0 sau đợt sửa chung R·L·N, `book.json` đã có 276 clip giọng Nga). Bản cũ: mã của artifact KMgpp6evxs3s6mvGSYpyvE, tải về `_cu/index.html` (không đưa vào git).
- Playwright ở 390×844 và 1280×800, thiết lập mặc định (không `?lang=`), AI và user giả lập. Chạy các bộ:
  - `tang0/dau-doc/_thu/sua/thu-{L,N,R}.js` và `hoi-quy.js`;
  - `doi-dang/_cong-cu/lan2-ru.js` (giọng Nga, dùng mp3 thật);
  - `lan2-p2.js` (một số mục P2).
- Ảnh và JSON nằm trong scratchpad của phiên, không đưa vào git.

## Mục P0/P1 của lần 1
| Mục | Lần 2 | Đo được |
|---|---|---|
| W02 (P1) ô vở tự chấm | **ngang** | Ở 1280: Enter chấm ô (`pm-f bad`) và chuyển sang ô sau. Ở 390: Enter lưu, chấm và mở ngay bảng nhập của ô kế; chữ gõ tiếp vào đúng ô mới (`secondVal:"7"`). |
| W04 (P1) "‹ Về sách giáo khoa" | **ngang** | Nút có trong vở; bấm vào thì về đúng trang SGK (`afterBack:"tb"`), cả 390 và 1280. |

## Mục P2 của lần 1
| Mục | Lần 2 |
|---|---|
| M01 số "325 146" | ngang: `math_kit` nhóm nghìn bằng khoảng trắng hẹp U+202F |
| V07 nút "Thay video" khi cờ tắt | ngang: GV + `teacher_media_replace` tắt thì không có nút (390, 1280) |
| B02 ý bỏ trống bị tô đỏ | ngang: `p11.q1` có 5 ô, điền 1 ô rồi Kiểm tra, 0 ô trống bị tô đỏ |
| W05 link `#w5` | ngang: mở trang 9 của vở |
| R12 thẻ "Gõ đáp án thế nào?" | ngang: Hướng dẫn có 5 thẻ |
| W06 mục lục vở 52 bộ | **còn kém (P2, N `modes/pin.js`)** |
| W07 chip điểm thang 10, 2 bộ khi trải trang | **còn kém (P2, L `modules/classroom.js`)** |

## Kiểm thêm ở lần 2
- **Giọng Nga mới:** cả 276/276 clip đều có `ru`. Khi đổi sang ru, `T0.media.play` phát file `audio_ru/ru_1.mp3`, tua đúng `start` 13,52 s (sau 2,5 s đến 15,85 s), không rơi về giọng trình duyệt. Ngăn dịch ở ru hiện chữ Kirin (396 ký tự ở 390, 919 ở 1280). Phụ đề video và Robo cũng hiện tiếng Nga.
- **Quét `hoi-quy.js`:** 0 lỗi console, 0 khung chưa hỗ trợ, 0 tràn ngang ở cả hai khổ. Video 16 nút, bài tập 24 nút. Robo 3 thẻ và 4 chip. Danh sách ngôn ngữ: uz, vi, ru, vi+ru, ru+vi.
- **Hồi quy Kimyo 8 và Fizika 8** (`so-sanh.py _goc` so với lần này): **TỤT 0**, 0 lỗi. Chỉ có hai khác biệt đã biết: hộp video từ 13 lên 16 nút, và dòng phụ bỏ mã sách.

## Tổng (ước tính; bảng CSV lần 1 đã mất khi đổi container, số đếm suy từ danh sách mục)
Lần 1: 42 ngang · 12 hơn · 7 kém · 1 thiếu. **Lần 2: ≈ 48 ngang · 12 hơn · 2 kém · 0 thiếu.** P0 = 0, P1 = 0, P2 = 2 (W06, W07).

## Gói phát hành (chưa publish)
`phat-hanh/matematika5/`:
- `<title>Matematika 5 · Trang gốc</title>`, `assetBase=''`, capabilities như Kimyo 8.
- Trang 2,8 MB, cộng 4 file `audio_ru` 23 MB, tổng **25,9 MB, 1 lượt**.
- 399 file cũ giữ nguyên trên server. Đã đối chiếu đủ 400 file bằng cách liệt kê.
- Kết quả lớp dạng cũ: db cũ có 1 tài liệu `res/s1_u_6f9…`. Sau khi phát hành, chạy `doi-dang/_cong-cu/chuyen-res.py` để chép sang `res/<uid>/s/<set>` và `res/<uid>` (xem `phat-hanh/README.md`).
