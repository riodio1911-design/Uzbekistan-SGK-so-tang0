# Quy tắc chung cho các agent nâng cấp Văn học 11 (K-a, K-b, K-c, C2) — 21/12/2026

- Repo: /home/claude/uzbekistan-sgk-so-tang0. Đọc trước: khung/PARITY-VH11.md (ma trận, mục 6 định dạng dữ liệu, đường db phải giữ như mẫu), khung/_thu/parity/danh-muc.csv, vanhoc11/BAO-CAO-CHUYEN.md, ke-hoach/TUYEN-MOI.md.
- Bản mẫu: mau/adabiyot11/ (mã nguồn người dùng) — CHỈ ĐỌC. Được đọc để làm cho khung ngang/hơn mẫu; mã khung viết lại cho khung (dùng chung nhiều sách), không chép nội dung tác phẩm/giáo án vào khung/.
- Dữ liệu sinh từ mau/ chỉ ở vanhoc11/_tu-mau/ (gitignore). KHÔNG commit, KHÔNG push dữ liệu đó; không đưa văn bản giáo án/tác phẩm vào file được commit.
- Mỗi agent chỉ sửa đúng nhóm file của mình (bảng dưới). Cần sửa file của agent khác: ghi yêu cầu vào khung/_yeu-cau/<agent-dich>.md (commit) thay vì tự sửa.
- Các agent chạy cùng một thư mục làm việc: `git add` đúng file của mình, commit, `git push origin HEAD` (không pull/rebase, không stash, không reset, không checkout file của người khác). Commit kết thúc bằng:
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_013f3EG9gZKUjXwBPWEfxvej
- Dựng: `python3 -I khung/build.py --book vanhoc11`. Đo: `node khung/_thu/parity/chay.js` (mục của mình phải lên Ngang/Hơn; 8 mục Hơn không được mất). Viết phép thử Playwright cho mục đã làm trong khung/_thu/<agent>/.
- Không dùng prompt/alert/confirm của trình duyệt (claude.ai chặn) — dùng hộp thoại trong trang.
- KHÔNG publish artifact nào. Không ghi vào artifact Adabiyot 11 số / Falsafa / Văn học 11.
- Phòng điều phối (MCP claude-artifacts, slug 98c8fc2c-1396-42c6-9ef9-9dde640f6aea, db_get rồi db_write kèm ifVersion): event `events/<agent>-<n>` {agent, loai: dang|xong|loi, msg, t: ISO +07:00, ten} ở đầu, mỗi mốc, cuối; cập nhật `agents/<agent>` (tien_do, buoc_hien_tai, trang_thai dang|xong). Kiểm `lenh/<agent>` và `lenh/_tat_ca` mỗi mốc ("dung" → dừng; `_tat_ca` ngày 27/11 đã xu_ly thì bỏ qua).

| Agent | Phạm vi | File sở hữu |
|---|---|---|
| k-vh11-a | P0 A-L1-37, A-N-11; K7 hạ tầng; K1 hoạt động tại chỗ; K4 Phụ lục; K5 Lớp I còn lại | khung/build.py, khung/CAPABILITIES.json, khung/khung.html, khung/loi/*, khung/doc/*, khung/goi/van-hoc/* |
| k-vh11-b | P0 A-L2-25; K3 soạn giảng + 20 kiểu slide; K6 đồ nghề trình chiếu | khung/lop/lop-hoc.js, khung/lop/live.js, file mới khung/lop/slide-*.js, khung/lop/trinh-chieu*.js |
| k-vh11-c | K2 gửi GV và lớp (roster, giao bài, anon, FAQ, nộp bài + báo cáo, Quản lý lớp, hộp câu hỏi, Bức tường lớp/bảng nhóm phía GV) + Lớp III còn kém | file mới khung/lop/quan-ly*.js, khung/lop/gui-gv*.js, khung/ai/* |
| c2-vh11 | C4 qr.json, C5 timeline/theory/shelf/world, C6 tên tác phẩm + bìa, C7 helpdata đủ ≥33 bài kèm guides (khớp bộ chọn khung) | vanhoc11/_tu-mau/* (không commit), vanhoc11/_cong-cu/chuyen-mau/* (commit) |

File mới cần nạp vào trang: chủ file ghi yêu cầu cho k-vh11-a (chủ build.py/khung.html) qua khung/_yeu-cau/k-vh11-a.md; k-vh11-a kiểm thư mục đó ở mỗi mốc và làm ngay.
