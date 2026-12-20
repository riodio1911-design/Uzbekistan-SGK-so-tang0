# Báo cáo khôi phục tầng 0 (agent K, 20/12/2026)

Nguồn sự thật: `index.html` của Kimyo 8 (`9aUMikLxPUfE81ZfXQMrZG`) và Fizika 8 (`XkSL3M4Xxuq4hwPMFGZyqK`), tải về `_khoi-phuc/` (không vào git). Tách theo chú thích `<script>/* <file> */` mà `build.py` chèn rồi `diff` với bản dựng từ repo. Mã hai bản phát hành trùng nhau từng byte (Kimyo 8 v13 đã mang cùng bản sửa).

## Đã khôi phục
- `components/sim/scene_player.js`: `fit()/fitSoon()` thu bề rộng hình cảnh khi thân modal tràn, tối thiểu 160 px (P1 V02).
- `modes/pin.js`: bề rộng trải hai trang cộng cả ngăn dịch mở cạnh (P2 G04, màn ≥ 900 px).
- `books/fizika8/book.json`: thêm 969 `media.clips.*.ru` + 16 mục `media.files` (audio_ru); bản cũ sao lưu ở `_khoi-phuc/fizika8/book.json.bak`. Kimyo 8: dữ liệu repo trùng bản phát hành.
- `dist/*/index.html` dựng lại cho 7 cuốn; `files.json` giữ danh sách `local_samples` cũ.

## Khác biệt còn lại (cố ý, vá lúc phát hành)
1. `core.js`: `T0.assetBase = ''` (phát hành vào URL cũ) thay cho `'mau/{book}/'` — đúng như CHANGELOG ghi.
2. `<title>`: “Fizika 8”/“Kimyo 8” thay cho “Fizika”/“Kimyo”.
3. Khung `<!doctype>…</body></html>` do nền tảng thêm khi publish.
Ngoài ba điểm này, toàn bộ 68 khối script (kể cả dữ liệu cuốn) và khung HTML trùng khớp.

## Không khôi phục được
- `books/*/preview/_mau/` (file mẫu cục bộ để chụp thử) không có trong repo và không nằm trong `index.html`; `build.py` hiện báo 0 file mẫu. Tải lại từ artifact khi cần (tool Artifact `read` với `path`).
- Ảnh chụp/kịch bản đối đẳng ngoài repo (thư mục `_thu/`, ảnh so sánh) — không có trong bản phát hành.

Kiểm tra: `kiem-tra-tat-ca.sh` 6/6 ĐẠT; `build.py --book all` sạch.
