# Gói phát hành vào URL cũ (dd2, Parity lần 2, 21/12/2026)

CHƯA publish. Chỉ làm sau khi chủ dự án bấm **Duyệt** trên thẻ `duyet/<cuon>` ở Phòng điều phối.

Mỗi thư mục `phat-hanh/<cuon>/` (sinh bằng `python3 -I doi-dang/_cong-cu/dong-goi.py <cuon> "<title cũ>"`):
- `index.html`: lấy từ `tang0/dau-doc/dist/<cuon>/index.html`, sửa `T0.assetBase = ''` (ảnh trang và audio nằm ở gốc artifact như bản cũ) và `<title>` = tên bản cũ. Lúc chạy, core vẫn đổi `document.title` theo ngôn ngữ đọc, giống bản Kimyo 8 đang chạy.
- `capabilities.json`: giống Kimyo 8 (`assets`, `db` 8 quy tắc hw/media/edit/quiz/res/res/{self}/grade/grade/{self}, `sample`, `user` profile). Tabiiy 5 thêm `downloads` vì bản cũ có dùng và cờ `workbook_export` cần nó.
- `files.json`: `moi` = file mới phải gửi (giọng Nga `audio_ru/*`, nguồn `media/<cuon>/audio_ru/`, không có trong git, phải còn trên đĩa lúc publish); `giu_nguyen` = file đã có ở artifact cũ, cùng đường dẫn. Khi publish cập nhật vào URL cũ, file không nhắc tới thì được giữ, nên không cần gửi lại.
- `luot.json`: chia lượt, mỗi lượt ≤ 58 MB. Lượt 1 gồm `file_path` = trang, `capabilities` và các file mới đầu tiên. Lượt sau publish lại cùng trang với `url` cũ và thêm `files`.
- `kiem-tra.json`: đối chiếu đường dẫn tham chiếu với mã cũ. Đã xác nhận trên server: M5 có đủ 400 file (liệt kê); A5 có `audio/ru/u10_p1_0.mp3` và `audio/vi/u1_p1_0.mp3` (đọc thử).

## Trình tự cho mỗi cuốn khi đã được duyệt
1. `Artifact read url=<url cũ>` (bắt buộc trước khi publish vào URL đó).
2. Lượt 1: `Artifact publish url=<url cũ> file_path=phat-hanh/<cuon>/index.html capabilities=<capabilities.json> files={<lượt 1>}`.
3. Các lượt sau, nếu có: publish lại cùng `file_path` và `url`, `files={<lượt k>}`.
4. Mở bản live ở 390 và 1280, đổi sang ru, phát thử một clip `audio_ru`.
5. Kết quả lớp dạng cũ (chỉ Matematika 5): chạy `doi-dang/_cong-cu/chuyen-res.py` (xem phần đầu file). Trong db cũ hiện có 1 tài liệu `res/s1_u_6f9…` (bộ s1, 0/34). Tài liệu cũ được giữ lại.

| Cuốn | URL cũ | Title cũ | Mới (MB) | Lượt |
|---|---|---|---|---|
| matematika5 | KMgpp6evxs3s6mvGSYpyvE | Matematika 5 · Trang gốc | 25,9 | 1 |
| tabiiy5 | MGvL84TKgp3AJe1vno1E5q | Tabiiy fanlar 5 · Trang gốc | 18,6 | 1 |
| informatika5 | 1bQZ8X7rrS8mNcy1usxUrm | Informatika 5 · Trang gốc | 28,8 | 1 |
| biologiya5 | D8AdZybRQoSnEg7s1L1XBB | Biologiya 5 · Sách số | 46,3 | 1 |
| adabiyot5 (ĐẠT sau sửa T02b, 21/12) | 1ej8BJtWKpfHEGc7Bm5mq3 | Adabiyot 5 · Sách số | 75,9 | 2 (56,4 + 19,5) |

## Dữ liệu GV trong db cũ (đọc 21/12)
- Matematika 5: `res` có 1 tài liệu (cần chuyển, xem trên); `hw` trống.
- Tabiiy 5 `media`, Informatika 5 `media`, Biologiya 5 `edit`: trống, không mất gì.
- Adabiyot 5 `quiz`: có 2 liên kết do GV thêm (tr.5 và tr.16, `kind:'link'`). Đã sửa (T02b, commit `2acddd3`): bản mới đọc `quiz/` dạng cũ và vẽ ghim tại `pg`/`y`, nên không mất. Tài liệu giữ nguyên, không cần chuyển.

## 25/12/2026 – Đã phát hành cả 5 cuốn vào URL cũ (theo Duyệt trên Phòng điều phối)
Mỗi cuốn: publish index.html + audio_ru (patch, giữ file cũ), rồi declare_capabilities như capabilities.json + downloads. Matematika 5: đã chép res/s1_u_6f9… sang res/<uid>/s/s1 và res/<uid>; tài liệu cũ giữ nguyên.
