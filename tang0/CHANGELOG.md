# Tầng 0 – lịch sử phiên bản

## v0.12.0-nhap, sửa chung sau Parity 5 cuốn (làm lại 20/12/2026)
Làm lại đợt sửa ngày 27/11, bị mất khi container bị thay. Báo cáo: `dau-doc/BAO-CAO-SUA-CHUNG.md`.
- **L, lõi và trình phát:**
  - `T0.media.play` tua đúng ở lần chạm đầu (T5 L06). Máy chủ không cho tua thì tải tệp thành blob; lời gọi cũ bị dừng trước khi có metadata không còn tự phát.
  - Tốc độ và nguồn giọng: `T0.media.voiceSource`, `setVoiceSource`, `T0.ui.speechControls()` (B5 L06, T5 A03).
  - Hàng đợi nghe `T0.media.queue` và thanh phát nhỏ `T0.ui.miniPlayer` (T5 A02).
  - Tự lưu nháp: `T0.store.autosave`; `renderEx` tự lưu và điền lại mọi ô (A5 B12).
  - `scene_player` có phụ đề bật/tắt, tốc độ, toàn màn hình và thời lượng (B5 V01). Nút "Thay video" theo cờ `teacher_media_replace` (M5 V07).
  - `screen_demo` tự chạy khi mở trong hộp, kèm `ctx.autoplay` (I5 D01). GV thay demo bằng video, db `media/<id>` (I5 T01). Phụ đề song ngữ (I5 L08).
  - `legacy_embed` song ngữ theo `T0.shownLangs` (T5 L07). Nhãn "Mã cũ (tạm)" chỉ GV thấy (T5 M05).
  - `T0.classroom.editBlock/canEdit/edits`: GV sửa câu hỏi, đáp án, gợi ý và ẩn/hiện; lưu db `edit/<id>` (không có db thì lưu cục bộ); áp khi tải. Có sự kiện `t0:contentedit` và `t0:teacher` (A5/B5 T01).
  - `T0.classroom.exportWork()` xuất bài làm ra HTML hoặc JSON, dùng capability `downloads` nếu có, không thì tải thẳng (T5 W06).
  - Số nhóm nghìn dùng khoảng trắng hẹp (M5 M01). Tên sách không lặp số lớp và không lộ mã sách (B5 G11).
- **N, điều hướng, bài học, đọc, vở:**
  - Ghim nghe và ngăn dịch hiện chữ của clip (gốc và bản dịch) kèm nút Nghe, không còn mã thô (T5 L04, L09).
  - Chạm dòng thì phát và hiện bản dịch của đúng dòng, trên đúng trang (A5 L02).
  - Câu hỏi trên trang có ô trả lời và nút Nhận xét AI; AI nhận văn bản đứng trước câu hỏi (A5 B01).
  - "Nghe cả trang/trải trang" dùng hàng đợi và thanh phát nhỏ, theo cờ `page_audio_queue` (A5 A01, T5 A02).
  - Ô vở tự chấm khi Enter hoặc rời ô. Ở 390, Enter lưu và mở ngay ô kế tiếp (M5 W02).
  - Vở có nút "‹ Về sách giáo khoa", nhớ trang đang đọc (M5 W04). Link `#w5` mở bộ vở (M5 W05).
  - Có sự kiện `t0:route` (T5 R07).
  - Mô phỏng không có tiêu đề lấy tên khối bài (T5 M03). Hoạt động mở từ ghim có hướng dẫn và nút Nghe (T5 M04). Demo mở từ ghim tự chạy (I5 D01).
  - Bút, bút dạ và tẩy trên trang theo cờ `ink_on_page`, lưu theo trang (T5 W04). Nút tải bài làm theo cờ `workbook_export` (T5 W06).
  - Bài học:
    - Song ngữ theo `T0.dual`/`T0.lang2` (B5 L01).
    - `#l5` mở đúng bài và hash được ghi lại (B5 G07).
    - Dấu ✓ khi làm xong bài (B5 B07).
    - Có màn thuật ngữ theo cờ `glossary_view` (B5 A03).
    - Truyền `ai_context` là văn bản của bài (A5 B02).
  - Khối bài và bài tập có nút ✎ cho GV; khối/bài bị ẩn thì học sinh không thấy (A5/B5 T01).
- **R, Robo:**
  - Bong bóng Robo khi sang bài mới đã chạy, vì trang nay phát `t0:route` (T5 R07).
  - `prompts.json`: `hint` và `open_grade` có khối `{{#context}}` tùy chọn; `open_feedback` đã có `{{context}}` (A5 B02). `kiem-tra-loi-nhac.py` đạt.
  - Hướng dẫn có thêm thẻ "Gõ đáp án thế nào?" dựng từ dữ liệu cuốn và thẻ "Nghe sách thế nào?" (R05/R06/R12).
  - Nhập khóa cũ `robo:tasks` (R08). Nút "🤖 Đố nhanh" trong Bài học (R09).
- P2 khác: ô bỏ trống không tô đỏ (`short_answer`, M5/A5 B02).
- Kimyo 8 và Fizika 8 (`_thu/sua/hoi-quy.js`, so trước và sau ở 390 và 1280): không có mục nào tụt, 0 lỗi console.

## v0.10.0-dev, đợt 1, agent A (id và chỗ lệch): 19–20/11/2026
- **015 id bền:** quy tắc `<tập><trang>[.<series>].q<slug>` được ghi trong `schema/README.md`. Schema có thêm `$defs/exercise_series` `{kind, no, group, title}` và `exercise.series`. Công cụ `schema/_tools/id_ben.py` dùng được cả như thư viện lẫn để sinh lại id. Đã sinh lại id: matematika5 23, informatika5 115, kimyo8 38, fizika8 57 (gồm 24 hình `chizma`→`rasm_`). Id cũ được đưa vào `legacy_ids`. Mọi tham chiếu đã đổi theo. Nhãn tạm TC5/TC6 của matematika5 đã bỏ.
- **020 chỗ lệch:** sửa params `sim.scene_page_image` theo đầu đọc: `crop={page,box,volume?}` (bỏ `page` riêng); `picture_story.scenes` dùng cùng dạng. `kiem-tra.py` chỉ quét `@nguồn` ở các trường asset. Ví dụ adabiyot5 dùng 581.11×822.05, `make_trich.py` sửa theo. CSS vỏ 390 px: đã gửi yêu cầu cho D.
- **008 (yêu cầu của D):** `field.type` thêm `circle`, `open_button`. Thêm các trường `part`, `placeholder`, `size`, `list_ref`, `label`.
- **Dữ liệu field:** tách `part` ra khỏi `item_key`: matematika5 204 ô, tabiiy5 161 ô. Khóa cũ ghi ở `field.legacy_item_key` (trường mới).
- **Yêu cầu C/F (20/11):** `sequence[]` nhận `{text,image}` (tabiiy5: 8 SVG vẽ bằng mã gốc đã xuất ra file); `items[].answer` nhận `{uz,ru,vi}` (6 bài tabiiy5, ru/vi chưa duyệt); `list_examples` có mẫu theo ngôn ngữ; trục 9 thêm `ma_cu_nhung_tam`; thư viện mô phỏng thêm `sim.legacy_embed` và `ui_strings` cho 7 kind toán.
- **Yêu cầu E (20/11):** `sim.screen_demo` có `presets`, `stage_def`; `stage_template_ref` là cũ (inf5 đã bỏ, cùng TC01 ở 81 demo); `sim.spreadsheet_mini.interactive`; sửa ghi chú cReact0.
- **Yêu cầu G (20/11):** `classroom.result_key` nhận dạng phẳng (mặc định) và dạng lồng `<uid>/s/<set>` (chờ nhóm duyệt); `$defs/class_summary`; `content_overrides.lesson`; README có bảng ánh xạ khóa cũ (014). doi-chieu inf5 đếm preset stage.
- **kiem-tra.py:** mục 7 kiểm id theo quy tắc 015. Mục 8 mới kiểm 7 cuốn thật (schema + id + `@nguồn`): cả 7 đạt.
- `version` vẫn để 0.9.0. Việc nâng lên 0.10.0 để lúc đóng đợt 1.

## v0.9.0 (D2 đã chốt) – 18/11/2026
Chi tiết từng câu và người chốt: `quyet-dinh/D2.md`. JSON được áp bằng `quyet-dinh/ap-d2.py` (chạy lại được). Kiểm tra toàn bộ: `bash _cong-cu/kiem-tra-tat-ca.sh [--day-du]`.

- **Chấm đáp án (nhóm duyệt):** `accept_v2` là mặc định. Mọi dấu nháy đổi về ‘ (o' o` oʻ o’ → o‘, g' → g‘). `nrm_v1` chỉ còn là bí danh, bằng `accept_v2_math`. Thêm `grading_defaults` và `exercise.grading`. `ex.order` mặc định `per_position`.
- **Audio 64 kbps (nhóm duyệt):** ảnh trang bản Nga (`pages_ru/`) chuyển sang artifact đồng hành. Schema mới: `asset_sources`, đường dẫn `@<nguồn>/…`. Ngân sách: ≤ 230 MB, vượt thì chuyển ảnh trang rồi gỡ file thừa; không hạ bitrate. Đầu đọc đã giải được tiền tố `@`.
- **Giao bài + kết quả lớp cho cả 7 cuốn, GV chấm ở v1 (nhóm duyệt):**
  - db `hw/` (`$defs/assignment`), `res/` (`$defs/class_result`), `grade/` (`$defs/teacher_grade`).
  - `features.classroom`; khóa `features.teacher_grading`; `giao_vien` cho 5 dạng bài.
  - Ràng buộc: bật `results_to_db` thì phải có `classroom` và capability `db` + `user`.
- **Schema theo đề xuất các agent:**
  - `profile.subject_id/country/country_code/tutor`.
  - Media: `clip.render_hash`, `media.files.kind=subtitle`, `media_lang` có `zxx`.
  - Thuật ngữ và bài tập: `audio_ref`, `glossary.forms[]`, `cell_options`, `cards[].image`.
  - Đọc văn: `text_lines[7]` là `anchor_id`; `ai_feedback.role` theo id trong `prompts.json`.
  - Id bền thay id theo vị trí, id cũ giữ trong `legacy_ids`.
- **Từ điển trục:** thêm 7 giá trị (`video_nguoi_dan`, `chuan_hoa_dau_nhay_uz`, `giao_vien_cham_cau_mo`, `zxx`, `anh_trang_o_artifact_dong_hanh`, `teacher_grading`, `subtitles`). 26 enum sinh tự động. `kiem-tra-truc.py` quét thêm nhà máy media và tokens giao diện.
- **Giao diện:** quiz đổi sang crimson #AE2548, vở #6A3FB5. `--hue-purple` ở chế độ tối là #A88BE8 (tương phản 2.3 → 5.7). Font là tệp woff2 đi kèm artifact. Thang chữ các cấp đề xuất chuyển sang `duyet_d2`.
- **Gia sư:** luật tuổi chuyển sang `duyet_d2`. Kết quả AI chấm lưu cùng bài làm trên db.
- **Nhà máy media:** chỉ còn 64 kbps. Mặc định không lập phiếu cho câu `na=1` và điểm `mo_rong`: còn 5.947 phiếu, 0 lỗi schema. CER đã duyệt.
- **README:** sửa tên cũ còn sót từ trước điều hòa trục (schema, bai-tap, mo-phong, gia-su, giao-dien); mỗi thành phần có mục "Đã chốt ở D2".
- **Phiên bản:** `"version": "0.9.0"` ở book.schema, features.schema, tu-dien-truc, prompts, tokens, danh-muc-loai-media. `schema_version` của dữ liệu là "0.9.0"; "0.9" vẫn hợp lệ.
- **Kiểm tra:** 8/8 bộ kiểm tra đạt, gồm `dau-doc/build.py` và Playwright trên `dist/` (0 lỗi console).

## v0.9-nhap (18/11/2026) – thử nghiệm 1, chờ điểm duyệt D2
- D1 thông qua (thử nghiệm 1): giữ khung 9 trục; thêm "trang dựng lại chữ thật" (trục 1), "mô phỏng thao tác phần mềm" (trục 6); chế độ nền "trang gốc + ghim", lớp bật thêm "bài học" và "đọc văn".
- Bước ② Hợp nhất: 6 agent + 1 agent điều hòa trục.
  - schema/: book.schema.json, features.schema.json; 178/178 dòng ánh xạ; 10 file ví dụ hợp lệ.
  - thu-vien/bai-tap/: 24 mục (22 dạng ex.* + 2 trợ giúp); phủ 59/59 mã gốc.
  - thu-vien/mo-phong/: 57 mục sim.*, 200 tham số; 3 khung phát + 9 kiểu cảnh chung.
  - gia-su/: 7 vai trò, 2 nhân vật; 106 lời nhắc điền thử, 0 lỗi.
  - tri-thuc/: 2.701 thuật ngữ (uz/vi 100 %, ru 99,4 %, kaa 0 %); 39 khái niệm bộ mục.
  - giao-dien/: 103 token thay 137/137 biến cũ.
  - tu-dien-truc.json: 210 giá trị cho 9 trục, nguồn duy nhất; enum schema sinh từ đây.

## v0.9-nhap +media (18/11/2026)
- nha-may-media/: hệ multi-agent media trong mỗi cuốn (tổ 4 agent của cuốn + nhà máy 7 agent dùng chung), 13 loại media.*, phieu-dat-hang.schema.json, ket-qua.schema.json, quy tắc cache source_hash.
- Kiểm kê media 7 cuốn: 7.405 điểm cần media; lập thử 6.937 phiếu (uz 3.232, ru 3.232, vi 473), 0 lỗi schema. Chưa sản xuất file (không có quyền gọi ElevenLabs/HeyGen từ phiên này).

## v0.9-nhap +đầu đọc (18/11/2026)
- dau-doc/: đầu đọc dùng chung (core.js, window.T0) với 3 chế độ: pin (nền), lesson, reading; 5 renderer bài tập, 4 mô phỏng; build.py → dist/index.html. Bản xem trước publish lên Artifact (chương mẫu kimyo8, tabiiy5, adabiyot5).

## D3 (19/11/2026)
- Nhóm duyệt chốt theo đề xuất cho 21 câu D3 và 65 đề xuất (`quyet-dinh/D3.md`). Bắt đầu đợt 1 (P0) → v0.10.

## v0.10.0 (20/11/2026) – đợt 1 (P0) xong
- 7 agent: id bền (233 id đổi, legacy_ids), 18 renderer bài tập, cảnh chữ/thẻ + phân số, ô nhập trên trang vở + trang dựng lại chữ thật, 10 mô phỏng Hóa–Lý + screen_demo (81 demo), 7 mô phỏng Toán + legacy_embed tạm cho tabiiy5, lớp học (giao bài, kết quả lớp, điểm GV, video GV) + chuyển bài làm cũ.
- Trên book.json thật của 7 cuốn: 0 khung "chưa hỗ trợ", 0/3.489 ghim không mở được, không lỗi console, không cuộn ngang ở 390 px.
- Khóa kết quả mặc định: dạng lồng `<uid>/s/<set>` (D3 bổ sung 20/11).
- Bản xem trước Kimyo 8 đã publish (artifact mới, bản cũ giữ nguyên).

## v0.11.0-nhap (20/11/2026) – đợt sửa đối đẳng
- Tiêu chí nghiệm thu mới: bảng đối đẳng với bản cũ (ngang/hơn từng tính năng, thử ở mặc định, mỗi cờ features có phép thử). Thay cho "không còn khung chưa hỗ trợ".
- Robo dùng chung (components/tutor/robo.js) ở mọi chế độ; ngôn ngữ mặc định theo reader_langs (vi), song ngữ uz+vi, Việt+Рус; thuyết minh mp3 thu sẵn; trình phát mới; cShell vẽ lại; thay video GV; mục lục, hình thu nhỏ, ngăn bản dịch + OCR, #pN.
- Kimyo 8: đối đẳng 54 tính năng v1 19 ngang/3 hơn/14 kém/18 thiếu → v2 47 ngang/6 hơn/1 kém/0 thiếu – đạt tiêu chí thay bản.

## Phát hành Kimyo 8 trên tầng 0 (21/11/2026)
- Nhóm duyệt đồng ý thay Kimyo 8 sau khi thêm giọng tiếng Nga. 754 cảnh thuyết minh tiếng Nga sinh bằng giọng Google Dịch (gTTS), 172 phút, 14 sprite 64 kbps, khớp mẫu âm thanh (lệch ≤ 0,05 s); tiếng Uzbek tạm chưa làm.
- Phát hành vào chính URL cũ (giữ bài làm học sinh trong trình duyệt và db). Ảnh trang uz/ru và audio vi dùng lại file sẵn có của artifact; T0.assetBase = '' cho bản tại chỗ. Ảnh trang Nga giữ chung artifact (không tách đồng hành).
