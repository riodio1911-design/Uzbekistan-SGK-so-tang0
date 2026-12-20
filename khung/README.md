# khung/ — khung dùng chung cho sách nhân văn (Văn học, Triết học, …)

Một cuốn = **dữ liệu** (`<cuốn>/book.json` + ảnh) + **gói phương pháp** (`goi/<môn>/`) + **khung** (mã chung). Không viết tay app riêng cho từng cuốn.

```
khung/
  khung.html          vỏ trang: CSS (sáng/tối, điện thoại/máy tính) + chỗ chèn cấu hình và script
  build.py            gộp thành một trang + chuyển dữ liệu V1 -> book.json/geo.json chạy được + files.json để publish
  loi/                lõi: core.js (tiện ích, chuỗi VI/UZ, lưu máy+db, năng lực claude.use, điều hướng, giao diện)
                      nap.js (nạp dữ liệu), help.js (trợ giúp ❓ — nguyên bản dùng chung của 2 mẫu), khoi-dong.js
  doc/                Lớp I: doc.js (trang chủ, mục lục, Văn bản/Trang gốc, lớp bật/tắt), danh-dau.js (chọn chữ, 3 màu,
                      ghi chú, tô lên ảnh trang), so-tay.js (Sổ tay, Nhật ký, Thẻ ôn, Gửi GV), tim-kiem.js (tìm + Phụ lục)
  lop/                Lớp II: lop-hoc.js (giáo án theo giai đoạn, dàn slide, trình chiếu, lớp trực tiếp, hộp câu hỏi, bài nộp),
                      live.js (lớp trực tiếp qua room — nguyên bản dùng chung của 2 mẫu)
  ai/                 Lớp III: ai.js (sample, giải nghĩa, dịch, con đường neo đoạn văn, nhân vật AI, viết + phản hồi)
  goi/van-hoc/        gói ASLEM: hang-so.js (hằng số trích từ mẫu), goi.js (giao diện gói), helpdata.js (bài trợ giúp)
  _thu/               mau-nho.json (sách giả nhỏ), chay.js / dbg2.js (Playwright), anh/ (ảnh thử, không vào git)
  dist/<cuốn>/        bản dựng: index.html + files.json trong git; ảnh không vào git
  PHAN-TICH.md · SO-VOI-MAU.md · CAPABILITIES.json · YEU-CAU-V1.md
```

Dựng và thử:
```
python3 -I khung/build.py --book vanhoc11            # -> khung/dist/vanhoc11/
python3 -I khung/build.py --thu                      # sách giả nhỏ -> khung/dist/thu/
node khung/_thu/chay.js khung/dist/vanhoc11 khung/_thu/anh gv
```
Publish (điều phối viên làm): trang = `dist/<cuốn>/index.html`, `files` = map trong `dist/<cuốn>/files.json`, `capabilities` = `CAPABILITIES.json`. Bản lớp học: `--ban lop --url-sach <url bản sách>`.

Giao diện gói (`window.GOI`) được mô tả ở đầu `goi/van-hoc/goi.js`; gói mới chỉ cần cung cấp cùng các khoá.
