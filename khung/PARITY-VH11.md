# PARITY Văn học 11 ↔ Adabiyot 11 (bản mẫu, mã nguồn đầy đủ)

Lần đo 1 · 21/12/2026 · agent P-VH11. Đo lại: `node khung/_thu/parity/chay.js` (≈2,5 phút; `--dung-lai-mau` nhanh gấp đôi; `--chi-tinh` chỉ chấm lại).
Danh mục đầy đủ + bằng chứng từng phép thử: `khung/_thu/parity/danh-muc.csv`. Ảnh chụp: `khung/_thu/parity/_anh/` (không vào git).

Lần so trước (`khung/SO-VOI-MAU.md`, 52 mục) chỉ xem artifact. Lần này danh mục lấy **từ mã nguồn** `mau/adabiyot11/` (app.js 3 078 dòng, live.js, help.js + helpdata.js, lessons.js + lessons2.js, actvi.js, langx.js) và **bấm thật cả hai bản** bằng Playwright.

## 1. Tóm tắt

| | Số mục |
|---|---|
| Tổng tính năng | **118** (110 của mẫu + 8 mục Văn học 11 hơn) |
| Ngang | **39** |
| Hơn (VH11 có, mẫu không) | **8** — phải giữ |
| Kém | **21** |
| Thiếu | **50** |
| P0 (mất dữ liệu / không dùng được) | **3** (cả 3 là lỗi của mã khung, sửa nhanh) |
| P1 (thiếu thứ người dùng thấy rõ) | **35** (K 27 · C 8) |
| P2 (đánh bóng) | **33** (K 30 · C 3) |

**Kết luận lần 1: CHƯA ĐẠT.** Nhận xét của người dùng đúng: Lớp I của Văn học 11 dừng ở "đọc + đánh dấu + con đường AI"; phần làm cho mẫu thành *sách giáo khoa số* — **hoạt động của sách thành ô trả lời tại chỗ, bức tường lớp, bảng nhóm, nộp bài kèm báo cáo, Phụ lục 4 phần, QR NXB, bản dịch câu hỏi** — chưa có. Lớp II có bộ khung chạy được nhưng thiếu **phương án, biên tập slide, giáo án mẫu viết tay (20 bài/372 slide), đưa câu hỏi/bài làm HS lên slide, tư liệu dẫn nhập, giao bài, quản lý lớp**, và bộ đồ nghề trình chiếu (bảng vẽ, ghi chú, đồng hồ, QR…). Lớp III gần ngang (11/15 Ngang).

### Tiêu chí ĐẠT (lần đo sau)
1. **0 P0, 0 P1.**
2. **Không mục nào "Thiếu"** (kể cả P2), ngoại trừ mục người dùng loại trừ: **giọng đọc tiếng Uzbek** (không có trong danh mục).
3. **8 mục "Hơn" phải còn** (V-01…V-08); mục nào rơi xuống sẽ được chấm "Mất" và chặn ĐẠT.
4. `chay.js` thoát mã 0 và in `KẾT LUẬN: ĐẠT`. Mục `Kém` mức P2 được phép còn, nhưng nên ghi lý do trong CSV.

### Cách đo và giới hạn
- `thu-thap.js` phục vụ thư mục bằng máy chủ HTTP cục bộ, giả lập `window.claude.use` (`mock.js`): db trong localStorage dùng chung các trang cùng nguồn (onSnapshot có sự kiện chéo trang), user GV (`canEdit=true`) / HS, `sample` trả lời giả + đếm lời gọi, `tts`/`dictation`/`downloads`/`assets` ghi nhận lời gọi, **`room` qua BroadcastChannel** (trang chiếu + trang HS thật trong cùng trình duyệt).
- Bấm theo **chữ hiển thị** (Phụ lục, Lớp học số, Trình chiếu, tên tab…), không theo id riêng của từng bản → chạy lại được sau khi khung đổi giao diện. Màn: 1280×800 HS và GV (VI, sáng), 390×844 HS và GV, UZ + tối ở cả hai cỡ. Luồng hành vi: chọn chữ (văn bản hoặc chạm ảnh trang) → đánh dấu; hỏi GV → GV thấy; trả lời hoạt động; mở con đường; tìm kiếm; Phụ lục; lớp học số mọi tab; trình chiếu + 12 phím; bật lớp trực tiếp → HS thứ hai vào bằng mã; thử mất dữ liệu bài nộp.
- Font Google / cdnjs (qrcode.js) bị chặn — bỏ qua. `/_blob/<id>` của mẫu không có cục bộ (4 yêu cầu) — ghi nhận, không tính lỗi.
- Giả lập **không kiểm quyền db** (mọi người như admin): lỗi quyền chỉ lộ trên claude.ai thật — xem mục 6 về `CAPABILITIES.json`.
- Phép thử "M" (chuỗi có trong bản dựng) là bằng chứng yếu, chỉ dùng cho tính năng phải bấm sâu nhiều bước; người nâng cấp nên thay dần bằng phép thử "S"/"V".

## 2. Ba lỗi P0 (mã khung, sửa trước mọi việc khác)

| Mã | Lỗi | Tái hiện | Sửa |
|---|---|---|---|
| **A-L2-25** | **Lớp trực tiếp không hiện mã lớp** → HS không vào được | Trình chiếu → `L`: `liveOn()` thêm `#psLive` (mã + QR) vào `#psv` rồi gọi `show(PR.i,0)` — `show()` ghi đè `#psv.innerHTML` nên hộp mã biến mất ngay; bấm `L` lần nữa chỉ bật/tắt một phần tử không còn tồn tại. Đã kiểm: `#psLive` = false sau `L` | `khung/lop/lop-hoc.js` `liveOn`/`show`: đặt hộp mã ngoài `#psv` (vd. con của `#pres`) hoặc vẽ lại trong `show()` |
| **A-L1-37** | **Mất bài nộp** khi HS đổi máy / xoá trình duyệt | db có `sub/u_hs1` (bài nộp từ máy khác) → mở trang (localStorage trống) → nộp bài mới → `pushSub()` ghi `R.SUB.slice(-100)` đè cả tài liệu: bài cũ mất (đo tự động: `subKeep=false`) | `khung/doc/so-tay.js`: trong `KH.on('db')` nạp `sub/<uid>` và `mergeById` vào `R.SUB` trước khi cho nộp (như `loadMySub` của mẫu) |
| **A-N-11** | `prompt()` / `confirm()` của trình duyệt — **khung xem claude.ai chặn** → nút "＋ Lớp mới" không làm gì | Lớp học số → ＋ Lớp mới: hộp thoại trình duyệt (đo được ở Playwright; trên claude.ai trả `null`) | `lop-hoc.js` dòng `cnew`, `loi/core.js` `KH.confirm`: hộp thoại trong trang như `uiConfirm` của mẫu (L3065) |

## 3. Ma trận theo nhóm
Cột "Điểm đo" = tỉ lệ phép thử đạt (mẫu · VH11); chi tiết từng phép thử ✓/✗ trong CSV.

### Nền — 16 mục · Ngang 8 · Hơn 1 · Kém 4 · Thiếu 3

| Mã | Tính năng (theo mã mẫu) | Nơi trong mã mẫu | VH11 | Mức | Chủ | Điểm đo |
|---|---|---|---|---|---|---|
| A-N-01 | Mở sách có tiến độ tải | app.js boot() L86–95 | Ngang |  |  | mẫu 100% · VH 100% |
| A-N-02 | Song ngữ giao diện VI/UZ | app.js T{vi,uz} L9–42, applyLang L154 | Ngang |  |  | mẫu 100% · VH 100% |
| A-N-03 | Giao diện tự động / sáng / tối | applyMode L164–170 | Ngang |  |  | mẫu 100% · VH 100% |
| A-N-04 | Chế độ Daylight (tương phản cao, chữ to, đọc ngoài trời) | index.html :root[data-mode=day]; th_day | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-N-05 | Điều hướng bằng địa chỉ #bài/trang | boot L98, hashchange L238 | Ngang |  |  | mẫu 100% · VH 100% |
| A-N-06 | Lưu máy + tài khoản, gộp không mất | persist/loadDoc L75–82, mergeNb/mergeJr L124 | Ngang |  |  | mẫu 100% · VH 100% |
| A-N-07 | Trang chủ: bìa, số liệu, đọc tiếp, mục lục theo phần, thẻ tính năng | renderHome L271–297 | **Kém** | P2 | C | mẫu 100% · VH 75% |
| A-N-08 | Mục lục bên: theo phần, ✓ đã đọc, tên tác phẩm | toc() L225–235, wbadge L223 | **Kém** | P2 | C | mẫu 100% · VH 50% |
| A-N-09 | Bố cục điện thoại không tràn ngang | CSS .app, .mob | Ngang |  |  | mẫu 100% · VH 100% |
| A-N-10 | Bảng bên mở được trên điện thoại | #bSide L379 | Ngang |  |  | mẫu 100% · VH 100% |
| A-N-11 | Hộp xác nhận/nhập trong trang (không dùng confirm/prompt của trình duyệt) | uiConfirm L3065 | **Kém** | P0 | K | mẫu 100% · VH 0% |
| A-N-12 | Cập nhật trực tiếp cấu hình của GV | cfgWatch L140–152 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-N-13 | Quyền GV = canEdit; HS không thấy Lớp học số | boot L109,116 | **Kém** | P2 | K | mẫu 100% · VH 50% |
| A-N-14 | Chạy không lỗi console | — | Ngang |  |  | mẫu 100% · VH 100% |
| A-N-15 | Liên kết bản sách ↔ bản lớp học (BOOK_URL, mã QR mở sách) | BOOK_URL L2079, drawQr L2484 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| V-07 | [VH11] Khung chung: cuốn mới chỉ cần dữ liệu + gói (không viết mã riêng) | — | **Hơn** |  |  | tay: mẫu 0 · VH 1 (kiến trúc khung/ + goi/ (README)) |

### Lớp I — 49 mục · Ngang 15 · Hơn 6 · Kém 7 · Thiếu 21

| Mã | Tính năng (theo mã mẫu) | Nơi trong mã mẫu | VH11 | Mức | Chủ | Điểm đo |
|---|---|---|---|---|---|---|
| A-L1-01 | Trang gốc (ảnh trang) có lớp phủ tương tác | paintScan L468–492 | **Kém** | P1 | K | mẫu 100% · VH 60% |
| A-L1-02 | Chọn chữ trực tiếp trên ảnh trang (chạm câu / kéo / dòng thơ) | locate/pointer L549–585 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-03 | Toạ độ theo DÒNG cho tô trên ảnh trang | rectsFor L456 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-04 | Đánh dấu 3 màu + ghi chú | showPop L529, addMark L599, noteDialog L604 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-05 | Hỏi giáo viên từ đoạn chọn | askTeacher L609, sendAnon/sendNamed L1358–1395 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-06 | Trích dẫn có nguồn (chép «…» (Adabiyot 11, tr.)) | pop cite L593 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L1-07 | Nghe đọc (đoạn chọn, khối, ghim 🔊) | say L735, pin.au | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-08 | Giải nghĩa AI (mức 2, không cảm nhận thay) | explain L741 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-09 | Dịch AI đoạn chọn (thơ dịch thành thơ), có nhãn | translateOne L745 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-10 | Bản dịch tham khảo cả trang khi cuộn (nút "Dịch trang sách", bộ nhớ đệm chung) | toggleTr/queueJob/runJobs L1002–1049 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L1-11 | Lớp bật/tắt (đánh dấu, chú thích, từ khoá/thuật ngữ, âm thanh, AI) | layersHTML L267, applyLayers L350 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-12 | Chú thích cuối trang bấm được (số mũ → bong bóng) | showFn L385 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-13 | Từ khoá được giải nghĩa theo trang | queueJob("gl") L1004, paintGlossText L444 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-14 | Nhãn mục của sách dịch sang tiếng Việt (giữ nguyên văn) | LABVI/PVI L241–249 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-15 | Câu hỏi/nhiệm vụ của sách dịch sẵn sang tiếng Việt (583 mục), nguyên văn gập lại | actvi.js, ACTN L1119 | **Thiếu** | P1 | C | mẫu 100% · VH 0% |
| A-L1-16 | Sổ tay theo bài (3 màu, câu hỏi đã gửi, bài làm của em) | side() nb L645–657 | **Kém** | P1 | K | mẫu 100% · VH 67% |
| A-L1-17 | Nhờ AI giải nghĩa các chỗ 🔴 (Thắc mắc) | askRed L751 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L1-18 | Tải sổ tay .md | exportMd L697 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-19 | Nhật ký theo bài | side() jr L658 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-20 | Đọc xong / tiến độ ✓ / bài trước–sau | endbar L332–336 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-21 | Tìm kiếm toàn sách có tô từ khoá | buildIndex/search L2600–2616 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L1-22 | Chip thời đại của bài → trục lịch sử | eraOf, erachip L312 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L1-23 | QR của NXB thành liên kết thật (video/audio/PDF đúng mục) | QRMEDIA/QRS/openQR/qrCard L2566–2598 | **Thiếu** | P1 | C | mẫu 100% · VH 0% |
| A-L1-24 | Hoạt động của sách nhận diện thành 9 loại, gắn nhãn tại chỗ | RUB/computeActs L1051–1117 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L1-25 | Ô trả lời tại chỗ cho từng câu hỏi hoạt động (lưu, sửa, 🎤) | ansBox/ansInner/saveAns L1125–1225 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L1-26 | Danh sách "Hoạt động trong bài" ở bảng bên (tiến độ x/y) | side() path L631–633 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L1-27 | Chia sẻ câu trả lời với lớp + Bức tường lớp | openWall/setShare L1187–1221 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L1-28 | AI phản hồi / AI hỏi thêm trên câu trả lời hoạt động | aiAnswer L1175, actAI L1251 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L1-29 | Trước và sau khi đọc (so sánh câu trả lời "Trước khi đọc" ở cuối bài) | beforeAfterHTML L1167 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L1-30 | Bảng nhóm chung trong hoạt động nhóm (+ link sản phẩm, AI phản biện / trợ lý nhóm) | hydrateGrp/grpWrite/grpLinkWrite L1228–1250 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L1-31 | Hoạt động sáng tạo: gợi ý ý tưởng AI, tải bài sáng tác, nhãn tách nguyên tác | S2.ideas/dl/mineTag | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L1-32 | Mục Kiến thức: tự kiểm tra (AI trắc nghiệm) + tìm ví dụ trong bài | S2.quiz/examples, actAI | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L1-33 | Mục Nghe–xem / Đọc thêm: tìm bản ghi, thời gian đọc, "đã đọc phần này" | S2.find/readTime/readDone, readMinutes L1154 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L1-34 | Lớp của em gắn với danh sách lớp của GV (bài đang học, hạn nộp) | clsBarHTML L1306, saveMyCls L1320 | **Kém** | P1 | K | mẫu 100% · VH 33% |
| A-L1-35 | Câu hỏi ẩn danh thật + trả lời chung cho cả lớp (FAQ), rút lại | sendAnon L1358, loadFaq L1322 | **Kém** | P1 | K | mẫu 100% · VH 33% |
| A-L1-36 | Nộp bài & báo cáo học tập (chọn bài làm đã có, lời nhắn, nhận xét GV) | sendHTML L1335, unitReport L1324 | **Kém** | P1 | K | mẫu 100% · VH 33% |
| A-L1-37 | Không mất bài nộp khi đổi máy/xoá trình duyệt | loadMySub L1323 | **Kém** | P0 | K | mẫu 100% · VH 50% |
| A-L1-38 | Phụ lục · Trục lịch sử văn học (thang năm, dân gian, tác giả, sự kiện có trang, văn học thế giới) | TL/tlHTML L2733–2825 | **Kém** | P1 | C | mẫu 100% · VH 25% |
| A-L1-39 | Phụ lục · So sánh hai tác phẩm hai thời kỳ (AI gợi 4 câu hỏi) | tlCompare L2827 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L1-40 | Phụ lục · Sổ tay lý luận văn học (sách định nghĩa / sách dùng chưa định nghĩa, chỗ xuất hiện) | TH_DEF/TH_USE/thHTML/thAI L2760–2869 | **Thiếu** | P1 | C | mẫu 100% · VH 0% |
| A-L1-41 | Phụ lục · Thẻ ghi nhớ lý luận (lật thẻ, Đã nhớ/Chưa nhớ) | fcHTML L2852 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L1-42 | Phụ lục · Giá sách mở rộng cả năm (lọc, đánh dấu đã đọc/xem, phiếu đọc 4 câu, QR NXB) | shItems/shHTML/shNoteDlg L2870–2929 | **Thiếu** | P1 | C | mẫu 100% · VH 0% |
| A-L1-43 | Phụ lục · Dự án & nhóm (HS: nhóm em, vai, tiêu chí, nhận xét) | grHTML/hydrateGr L2930–2969 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| V-01 | [VH11] Thuật ngữ gạch chân lấy từ chú thích của sách (nguồn là sách, không phải AI) | — | **Hơn** |  |  | mẫu 0% · VH 100% |
| V-02 | [VH11] Thẻ ôn có lịch lặp lại 1→3→7→16→35 ngày | — | **Hơn** |  |  | mẫu 0% · VH 100% |
| V-03 | [VH11] Đối chiếu nguồn chữ ↔ ảnh trang (Kiểm định) | — | **Hơn** |  |  | mẫu 0% · VH 100% |
| V-05 | [VH11] Văn bản đọc lại song song trang gốc (chuyển từng trang) | — | **Hơn** |  |  | mẫu 0% · VH 100% |
| V-06 | [VH11] Mở con đường ✦ Trải nghiệm ngay từ đoạn chọn | — | **Hơn** |  |  | mẫu 0% · VH 100% |
| V-08 | [VH11] Gửi một mục nhật ký cho GV | — | **Hơn** |  |  | mẫu 0% · VH 100% |

### Lớp II — 30 mục · Ngang 4 · Hơn 0 · Kém 8 · Thiếu 18

| Mã | Tính năng (theo mã mẫu) | Nơi trong mã mẫu | VH11 | Mức | Chủ | Điểm đo |
|---|---|---|---|---|---|---|
| A-L2-01 | Vào Lớp học số (GV), chọn bài, chọn lớp / giáo án chung | openCls/renderCls L1743–1786 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L2-02 | Quản lý lớp (thêm lớp: tên, cơ bản/nâng cao, ghi chú; xoá) | classesDialog L1825 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L2-03 | Giao bài cho lớp (đang học, hạn nộp, lời dặn) → HS thấy | assignDialog L1818 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L2-04 | Giáo án 6 giai đoạn ASLEM: phương pháp, phút, lời dặn GV, bật/tắt AI từng bước | STG/MX L1397–1447, renderCls | Ngang |  |  | mẫu 100% · VH 100% |
| A-L2-05 | Thước bao phủ: 7 nhóm PP chương trình + 7 mô-đun ASLEM P01–P07 | covHTML L1504 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L2-06 | Nhiều phương án mỗi bài: mới / nhân bản / xoá / ✨ AI soạn phương án | aiVariant L1851, vtabs L1763 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L2-07 | Tick nội dung của sách đưa vào slide theo từng bước | candidates L1695, picks | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L2-08 | Giáo án mẫu viết tay cho từng bài (20 bài, 372 slide) | lessons.js, lessons2.js; lsnOf/lsnStage L2148–2156 | **Thiếu** | P1 | C | mẫu 100% · VH 0% |
| A-L2-09 | Kết xuất 20 kiểu slide có tương tác (hook, quote, two, voices, cp, sim, mission, imm, chat, sq, sw, table, cards, flow, gal, media, video…) | lsnRender L2157, lsAct L2124 | **Kém** | P1 | K | mẫu 100% · VH 50% |
| A-L2-10 | Dàn slide sinh tự động phong phú theo phương pháp (≈40 mẫu) | buildSlides L1920–2022 | **Kém** | P1 | K | mẫu 100% · VH 67% |
| A-L2-11 | Câu hỏi HS → slide "Từ các em" | v.sq, sqs L1776 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L2-12 | Bài làm HS → slide (ẩn tên/kèm tên) | v.sw L1778 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L2-13 | Tư liệu dẫn nhập của GV (đoạn dẫn, tranh, video, liên kết; tải ảnh lên) → slide + con đường 1 | worldDialog L848–904, uploadImg L2373 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L2-14 | Biên tập dàn slide (sắp xếp, sửa, thêm ý, thêm slide ảnh/liên kết, ẩn/hiện, xoá, về mặc định) | deckHTML/slideDialog/ovDialog L2285–2372 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L2-15 | Nhập slide từ PDF / ảnh (PowerPoint xuất PDF) | importDialog L2398, pdfPages L2386 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L2-16 | Giao diện trình chiếu: chủ đề, chuyển cảnh, hiệu ứng chữ, bố cục, phông, hiệu ứng nền, ảnh nền | LOOK/THX/lookOf L1608–1625 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L2-17 | Media trong slide: video/audio QR NXB + tranh của bài tự vào slide liên quan | L2024–2078 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L2-18 | Trình chiếu + phím tắt (←/→, B màn đen, F, Esc, L, T, N, D, Q) | keydown L2551–2564 | **Kém** | P2 | K | mẫu 100% · VH 33% |
| A-L2-19 | Ghi chú GV trên màn chiếu + ghi nhanh trong giờ | drawNotes L2478 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L2-20 | Bảng vẽ: bút, dạ quang, tẩy, xoá hết, bảng trắng | inkInit/inkDraw/inkTools L2489–2508 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L2-21 | Đồng hồ đếm giờ theo phút của bước | drawTimer/toggleTimer L2509 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L2-22 | QR sách số trên slide (HS mở đúng trang trên máy mình) | drawQr L2484 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L2-23 | AI trong slide (giải thích, câu hỏi đào sâu, bài mẫu để phân tích, phản biện, bản đồ, bảng so sánh có kiểm trích dẫn) | presAI L2514, presAI2 L1556 | **Kém** | P2 | K | mẫu 100% · VH 50% |
| A-L2-24 | Điểm kiểm tra + rẽ nhánh Củng cố / Tiếp tục / Mở rộng | cpAdd/cpPaint/choose L2087–2217 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L2-25 | Lớp trực tiếp: hiện mã lớp + QR, HS vào bằng mã, đếm người | live.js host/openStudent; liveToggle L2247 | **Kém** | P0 | K | mẫu 100% · VH 0% |
| A-L2-26 | Màn giáo viên (cửa sổ mới / điện thoại GV qua mã điều khiển), bản đồ tàu điện | live.js openWindow/openConsole | **Kém** | P2 | K | mẫu 100% · VH 33% |
| A-L2-27 | Nhật ký lộ trình sau tiết (các nhánh đã đi, số trả lời) | L2279 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L2-28 | Nội dung lớp học hiển thị tiếng Việt (dịch slide/tiêu đề, bộ nhớ đệm) | trS/trStrings/TRB/trFillCls L1647–1694 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-L2-29 | Hộp câu hỏi: lọc lớp, trả lời riêng/ chung, AI gom nhóm, đưa vào slide | loadInbox/renderClPane/replyDialog/aiGroupQs L1788–1850 | **Kém** | P1 | K | mẫu 100% · VH 50% |
| A-L2-30 | Bài nộp: xem, nhận xét gửi HS, AI gợi ý ý chính, đưa vào slide | renderClPane sub | **Kém** | P2 | K | mẫu 100% · VH 50% |

### Lớp III — 16 mục · Ngang 11 · Hơn 1 · Kém 2 · Thiếu 2

| Mã | Tính năng (theo mã mẫu) | Nơi trong mã mẫu | VH11 | Mức | Chủ | Điểm đo |
|---|---|---|---|---|---|---|
| A-L3-01 | 7 con đường cảm thụ tự chọn theo nội dung, neo chip ✦ đúng đoạn | PATHS L47, plan L174 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L3-02 | GV bật/tắt, bỏ, thêm con đường; cấu hình theo lớp | side() L639–643, saveCfg L687 | **Kém** | P2 | K | mẫu 100% · VH 33% |
| A-L3-03 | ✨ AI chọn con đường cảm thụ cho bài (GV) | aiPlan L757 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-L3-04 | Con đường 1 · Bước vào thế giới (AI dựng bối cảnh + tư liệu GV, chế độ không AI) | openPath L905, worldHTML L830 | **Kém** | P2 | K | mẫu 100% · VH 50% |
| A-L3-05 | Con đường 2 · Nhân vật (AI nhập vai, có nhãn mô phỏng) | openChar L934 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L3-06 | Con đường 3 · Không khí (nghe đoạn gốc + AI chỉ âm thanh, ánh sáng, nhịp) | openPath atmo | Ngang |  |  | mẫu 100% · VH 100% |
| A-L3-07 | Con đường 4 · Thưởng thức ngôn ngữ với thẻ "Lời hay, ý đẹp" (114 mục, 17 bài) | openLangP L954, langPicks/lxCard L1518–1540 | **Thiếu** | P1 | C | mẫu 100% · VH 0% |
| A-L3-08 | Con đường 5 · Tưởng tượng vượt văn bản (nhãn tưởng tượng) | openPath beyond | Ngang |  |  | mẫu 100% · VH 100% |
| A-L3-09 | Con đường 6 · Suy ngẫm và chia sẻ | openPath reflect | Ngang |  |  | mẫu 100% · VH 100% |
| A-L3-10 | Con đường 7 · Kết nối bản thân | openPath personal | Ngang |  |  | mẫu 100% · VH 100% |
| A-L3-11 | Viết và nhận phản hồi theo tiêu chí (không viết hộ) | openWrite L979 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L3-12 | Đọc chính tả 🎤 vào ô viết | micBtn/#dB click L780–790 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L3-13 | Ba nguyên tắc chèn vào mọi lời gọi AI + nhãn AI | GUARD L710 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L3-14 | Lưu vào nhật ký + đánh dấu con đường đã làm | saveJr/markDone L792–793 | Ngang |  |  | mẫu 100% · VH 100% |
| A-L3-15 | AI hoạt động trong con đường (gọi sample, stream) | ask L729 | Ngang |  |  | mẫu 100% · VH 100% |
| V-04 | [VH11] Cổng "đã đọc đoạn gốc" trước khi trò chuyện với nhân vật AI | — | **Hơn** |  |  | mẫu 0% · VH 100% |

### Trợ giúp — 3 mục · Ngang 1 · Hơn 0 · Kém 0 · Thiếu 2

| Mã | Tính năng (theo mã mẫu) | Nơi trong mã mẫu | VH11 | Mức | Chủ | Điểm đo |
|---|---|---|---|---|---|---|
| A-H-01 | Nút ❓ trợ giúp theo vai, hướng dẫn từng bước có tô chỗ bấm, hỏi AI | help.js; HELP.init L2567 | Ngang |  |  | mẫu 100% · VH 100% |
| A-H-02 | Đủ bài trợ giúp cho mọi tính năng (mẫu 33: 13 HS, 16 GV, 4 sự cố) | helpdata.js | **Thiếu** | P1 | C | mẫu 100% · VH 0% |
| A-H-03 | Liên kết tài liệu hướng dẫn HS / GV (artifact riêng) | HELP.init guides L2572 | **Thiếu** | P2 | C | mẫu 100% · VH 0% |

### GV — 4 mục · Ngang 0 · Hơn 0 · Kém 0 · Thiếu 4

| Mã | Tính năng (theo mã mẫu) | Nơi trong mã mẫu | VH11 | Mức | Chủ | Điểm đo |
|---|---|---|---|---|---|---|
| A-G-01 | GV thấy tab Gửi GV như HS + lối tắt mở Lớp học số | sendHTML L1335 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-G-02 | Giá sách: GV thêm tư liệu, gắn link đã kiểm tra, ghi chú theo lớp | L2871–2929 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
| A-G-03 | Dự án & nhóm: GV điều phối (số nhóm, vai, tiêu chí, nhận xét, AI gợi ý nhận xét) | grHTML/gxAI/saveGx L2932–2983 | **Thiếu** | P1 | K | mẫu 100% · VH 0% |
| A-G-04 | GV xem tất cả bảng nhóm của lớp trong hoạt động | hydrateGrp L1231 | **Thiếu** | P2 | K | mẫu 100% · VH 0% |
### Những gì Văn học 11 đã HƠN — phải giữ khi nâng cấp
V-01 thuật ngữ gạch chân lấy từ chú thích của sách (204 mục, nguồn sách chứ không phải AI) · V-02 Thẻ ôn có lịch 1→3→7→16→35 · V-03 Đối chiếu nguồn chữ ↔ ảnh trang (240 trang) · V-04 cổng "đã đọc đoạn gốc" trước khi trò chuyện với nhân vật AI · V-05 chế độ Văn bản song song Trang gốc (bản mẫu hiện hành chỉ hiện Trang gốc, ô trả lời của mẫu nằm trong hộp thoại) · V-06 nút ✦ Trải nghiệm ngay trong thanh chọn chữ · V-07 khung chung (cuốn mới = dữ liệu + gói, ~195 KB) · V-08 gửi một mục nhật ký cho GV. Ngoài ra: dữ liệu V1 tốt hơn (bảng lưới, QR giải mã có bbox, `line_boxes` từng dòng → A-L1-03 đã Ngang).

## 4. Việc cho K (mã khung: `khung/loi`, `doc`, `lop`, `ai`, `goi`, `build.py`) — theo thứ tự ưu tiên
Ước lượng tính bằng ngày công agent; mỗi gói xong chạy `chay.js --dung-lai-mau` để thấy mục chuyển sang Ngang.

| # | Gói | Mục | Ước lượng |
|---|---|---|---|
| K0 | **Sửa 3 P0**: hộp mã lớp trực tiếp; nạp+gộp `sub/<uid>` trước khi ghi; hộp thoại trong trang thay `prompt/confirm` | A-L2-25, A-L1-37, A-N-11 | 0,5 |
| K1 | **Hoạt động của sách tại chỗ**: nhận diện 9 loại (dùng `label.kind` của V1 + RUB của mẫu), nhãn/chip trong văn bản và trên trang gốc, ô "✎ Em trả lời" từng mục (lưu `aw` máy+db, sửa, 🎤), tab "Hoạt động trong bài" x/y, ✦ Nhận phản hồi / AI hỏi thêm, Chia sẻ + Bức tường lớp (`wall/<uid>`), Trước–sau khi đọc, bảng nhóm (`grp`), sáng tạo (gợi ý, tải về), kiến thức (tự kiểm tra, tìm ví dụ), nghe–xem/đọc thêm; Sổ tay thêm "Bài làm của em" | A-L1-24…33, A-L1-16, A-L1-26 | 3–4 |
| K2 | **Gửi GV & lớp**: roster đúng nghĩa (HS chọn lớp; bài đang học, hạn nộp), câu hỏi ẩn danh thật (`anon/<id>`, không lộ uid) + trả lời chung `faq/`, rút lại; Nộp bài = chọn câu trả lời đã có + báo cáo học tập + lời nhắn + xem nhận xét; GV: Quản lý lớp (tên, cơ bản/nâng cao, ghi chú), Giao bài, hộp câu hỏi (trả lời riêng/chung, AI gom nhóm), bài nộp (nhận xét, AI ý chính) | A-L1-34…36, A-L2-02, A-L2-03, A-L2-29, A-L2-30, A-G-01 | 2–2,5 |
| K3 | **Lớp học số – soạn**: nhiều phương án (mới/nhân bản/xoá/✨ AI soạn), tick nội dung sách vào slide, "Từ các em" (câu hỏi HS → slide), bài làm HS → slide, Tư liệu dẫn nhập (+ `assets` tải ảnh; tự vào slide và con đường 1), biên tập dàn slide (sắp xếp, sửa, thêm ý/slide, ẩn/hiện, xoá, mặc định), dàn slide sinh phong phú (~40 mẫu của `buildSlides`), **kết xuất đủ 20 kiểu slide của `lessons.json`** (voices, imm, sim, mission… có tương tác), chế độ VI cho nội dung lớp học | A-L2-06…14, A-L2-28, A-L3-04 | 5–6 |
| K4 | **Phụ lục 4 phần** (đọc dữ liệu C): Trục lịch sử (thang năm, dân gian, thế giới, chip thời đại ở bài), So sánh hai tác phẩm (AI), Sổ tay lý luận + thẻ ghi nhớ, Giá sách mở rộng (lọc, phiếu đọc, QR; GV thêm/gắn link/ghi chú theo lớp), Dự án & nhóm (HS + bảng điều phối GV, AI nhận xét) | A-L1-38…43, A-L1-22, A-G-02…04 | 3 |
| K5 | **Lớp I còn lại**: Dịch trang khi cuộn (AI + cache chung `cache/<id>`, ưu tiên `vi.json`), lớp phủ trang gốc đủ (ghim chú thích, chip hoạt động, nút QR), QR NXB (thẻ trong văn bản + nút trên mã, chọn tập PDF), Trích dẫn, Nhờ AI giải nghĩa chỗ 🔴, con đường 4 với thẻ Lời hay ý đẹp (`langx.json`), Daylight, cập nhật trực tiếp cfg (onSnapshot), cấu hình con đường theo lớp + ✨ AI chọn con đường, HS không thấy nút Lớp học số | A-L1-01, 06, 10, 17, 23 (đọc), A-L3-02, 03, 07 (đọc), A-N-04, 12, 13 | 2,5–3 |
| K6 | **Trình chiếu đánh bóng**: chủ đề/chuyển cảnh/hiệu ứng chữ/bố cục/phông/hiệu ứng nền/ảnh nền (ít nhất bằng LOOK của mẫu + 19 giao diện riêng của giáo án mẫu), phím T N D Q F, ghi chú GV + ghi nhanh, bảng vẽ, đồng hồ, QR sách số (BOOK_URL), AI trong slide (bài mẫu, phản biện, bảng so sánh có kiểm trích dẫn), media QR/tranh vào slide, nhập slide PDF/ảnh, Màn giáo viên (cửa sổ mới, mã điều khiển, bản đồ nhiều tuyến), Nhật ký lộ trình | A-L2-15…23, 26, 27, A-N-15 | 3 |
| K7 | `build.py`: chép + chuyển khoá các tệp mới của C (`langx.json`, `qr.json`, `theory.json`, `shelf.json`, `world.json`, `lessons.json`) từ id khối V1 sang `trang:chỉ số`; thêm vào `KH.cfg.opt`; `CAPABILITIES.json` thêm `assets` và luật db cho `aw` (data/users), `wall`, `anon`, `faq`, `grp`/`gx` (cfg), `cache`, `roster` | hạ tầng cho K1–K6, C | 0,5 |
| | | **Tổng K** | **≈ 20 ngày công** (song song được 3–4 agent) |

## 5. Việc cho C (nội dung/dữ liệu chuyển từ mẫu) — theo thứ tự
Nguồn: `mau/adabiyot11/*` (chỉ đọc, không commit) và artifact Adabiyot 11 số `MAMBQebsKYePo2rf1Zs2wR` (chỉ đọc: `read_artifact`, `list_assets`). Ghi vào `vanhoc11/` (build.py chép sang dist).

| # | Việc | Mục | Ước lượng |
|---|---|---|---|
| C0 | **Bảng ánh xạ** bài mẫu → bài VH11 và **khoá khối** mẫu (`trang:j` của mẫu) → id khối V1 (`p025-b07`), bằng so khớp chữ trên cùng trang (chỉ số `j` hai bên KHÁC nhau). Ghi `vanhoc11/_tu-mau/anh-xa.json`. Bài: u01→c01-l01 · u02→c02-l01 · u03→c03-l01 · u04→c03-l02 · u05→c04-l01 · u06→c05-l01 (+lab c05-l02) · u07→c05-l03 · u08→c06-l01 · u09→c06-l02 · u10→c06-l03 · u11→c06-l05 · u12→c06-l06 · u13→c06-l07 · u14→c06-l08 · u15→c06-l09 · u16→c06-l10 · u17→c07-l01 · u18→c07-l02 · u19→c07-l03 · u20→c07-l04. Bài VH11 không có ở mẫu: c03-l03, c05-l02, c06-l04, c06-l11, c07-l05, c07-l06 (lý thuyết/lab) | nền cho C1–C6 | 0,5 |
| C1 | `lessons.json` — 20 giáo án mẫu, 372 slide, 20 kiểu, giữ nguyên lược đồ mẫu; đổi mã bài, đổi tham chiếu khối; tài sản `/_blob/<id>` (27 tham chiếu trong giáo án) tải về từ artifact mẫu bằng `list_assets`/`read_asset` rồi để K/điều phối upload vào artifact mới | A-L2-08 (+ K3 kết xuất) | 1,5 |
| C2 | `vi.json` — 583 bản dịch câu hỏi/nhiệm vụ (`ACTVI`) + nhãn mục; khoá theo id khối V1 | A-L1-15 | 0,5–1 |
| C3 | `langx.json` — 114 thẻ "Lời hay, ý đẹp" (17 bài) | A-L3-07 | 0,5 |
| C4 | `qr.json` — 21 mã QR → đích thật (video cloudflarestream / audio / PDF nhiều tập) từ `QRMEDIA` + vị trí từ V1 `qr[].bbox` | A-L1-23, A-L2-17 | 0,25 |
| C5 | `timeline.json` đủ (≈45 mốc: tác giả sinh–mất, tác phẩm, sự kiện có trang, dân gian, văn học thế giới, mốc thời đại `TL_EV/TL_SEG`), `theory.json` (12 khái niệm sách định nghĩa + khái niệm sách dùng chưa định nghĩa, `TH_DEF/TH_USE`), `shelf.json` (mục Tavsiya / Mustaqil oʻqish của mọi bài, `SHK/shItems`) | A-L1-38, 40, 42 | 1 |
| C6 | Tên bài có tác phẩm ("Bobur · “Boburnoma”", `title_vi`), ảnh bìa `img/cover.webp`, tư liệu dẫn nhập mặc định (nếu mẫu có trong db cfg/*.world — đọc được qua artifact) | A-N-07, A-N-08 | 0,25 |
| C7 | `goi/van-hoc/helpdata.js` ≥ 33 bài (≥13 HS, ≥15 GV, sự cố) — **làm sau K** vì mỗi bài trỏ selector thật; thêm `guides {hs, gv}` | A-H-02, A-H-03 | 1 |
| | | **Tổng C** | **≈ 5,5 ngày công** |

## 6. Định dạng dữ liệu C phải tạo để khung đọc được
Quy ước chung: song ngữ `[vi, uz]`; neo đoạn văn bằng **id khối V1** (`"p025-b07"`, ổn định) — `build.py` đổi sang `"trang:chỉ số"` khi dựng (đã làm vậy với `vi.json`); trang = số trang sách.

```jsonc
// vanhoc11/lessons.json — y hệt lược đồ window.LESSONS của mẫu, khoá = mã bài VH11
{"c03-l02": {"name": ["Giáo án mẫu · …", "Namunaviy dars · …"], "idea": [vi, uz],
  "look": {"th": "diary", "tr": "flip", "an": "ink", "ly": "left", "bg": ["<asset id>"]},
  "st": [{"k": "warm|read|feel|disc|create|reflect", "m": "<khoá phương pháp>", "min": 5, "t": [vi, uz], "note": [vi, uz], "tg": "…",
          "sl": [{"t": "hook|quote|two|voices|cp|sim|table|chat|sq|mission|sw|list|imm|media|cards|video|flow|gal|ai|img", "...": "trường như mẫu", "src": "p025-b07"}]}],
  "sig": "…"}}
// vanhoc11/vi.json — {"p025-b07": "bản dịch tiếng Việt"}  (đã có đường đọc; thêm 583 mục ACTVI)
// vanhoc11/langx.json — {"c03-l02": [{"q": "câu trích nguyên văn", "pg": 27, "k": "p027-b03", "d": [vi, uz], "w": [vi, uz], "a": [vi, uz]}]}
//   d = biện pháp, w = cái hay, a = câu hỏi gợi cho HS
// vanhoc11/qr.json — {"1": {"kind": "V|A|P", "urls": ["https://iframe.cloudflarestream.com/…"], "page": 8, "bbox": [x0,y0,x1,y1], "k": "p008-b01", "ten": [vi, uz]}}
// vanhoc11/timeline.json — [{"u": "c03-l02", "a": "Zahiriddin Muhammad Bobur", "y": [1483, 1530], "folk": false, "world": false,
//                            "ev": [[1494, 25, "uz", "vi", 1529]]}]   + {"era": [[1917, "Cách mạng 1917", "1917 inqilob"], …]}
// vanhoc11/theory.json — [{"id": "memuar", "ten": [vi, uz], "dn": {"pg": 37, "k": ["p037-b02", "p037-b03"]} | null, "dung": ["c03-l02", "c07-l05"]}]
// vanhoc11/shelf.json — [{"id": "sh-…", "u": "c03-l02", "kind": "read|watch|listen", "ten": "…", "tac_gia": "…", "pg": 31, "k": "p031-b12", "qr": 5}]
// vanhoc11/world.json (tuỳ chọn) — {"c03-l02": {"text": [vi, uz], "items": [{"t": "img|video|link", "url": "/_blob/… | https://…", "cap": [vi, uz]}], "ask": [vi, uz], "ai": true}}
// khung/goi/van-hoc/helpdata.js — cùng lược đồ HELPDATA của mẫu: a(id, role 'hs'|'gv'|'all', nhóm, icon, [tiêu đề vi, uz], [[vi, uz, selector?, {go, pre, miss}?]…])
```
Dữ liệu người dùng/lớp (db) khung phải dùng đúng như mẫu để không mất khi chuyển: `data/users/<uid>/{nb,jr,prog,aw,fc,myq,mycls}`, `qa/<uid>`, `anon/<id>`, `ans/<uid>`, `faq/<id>`, `sub/<uid>`, `wall/<uid>`, `roster/<id>`, `cfg/<bài>[@lớp]`, `cfg/<uid>[@lớp]` (phương án), `cfg/shelf[@lớp]`, `cfg/grp_*`, `cfg/gx_*`, `cache/<id>`.

## 7. Gợi ý nâng cấp multi-agent
- **K-A** (Lớp I + Gửi GV): K0 → K1 → K2 (phần HS) → K5. **K-B** (Lớp II): K3 → K6 → K2 (phần GV). **K-C** (Phụ lục + hạ tầng): K7 → K4. **C-A** (dữ liệu): C0 → C2, C3, C4, C6 → C5 → C1 → C7 (sau khi K xong giao diện).
- Ràng buộc: K7 (đường đọc tệp) trước khi C nộp tệp; C0 trước C1–C6; helpdata cuối cùng.
- **P (đo)**: sau mỗi gói chạy `node khung/_thu/parity/chay.js --dung-lai-mau`; chỉ báo "xong" khi mục của gói chuyển Ngang và 8 mục Hơn vẫn còn. Nếu đổi chữ giao diện (vd. "Phụ lục", "Trình chiếu", "Em trả lời", "Bức tường lớp"), giữ chữ giống mẫu hoặc sửa regex trong `chay.js` kèm giải thích — không hạ chuẩn đo.
