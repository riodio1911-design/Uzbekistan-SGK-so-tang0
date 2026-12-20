# Đối chiếu khung (bản dựng `khung/dist/vanhoc11/`) với bản mẫu Adabiyot 11 số

Thước đo: **Ngang** = có và dùng được như mẫu · **Hơn** = có mà mẫu không có / làm tốt hơn · **Kém** = có nhưng mỏng hơn mẫu · **Thiếu** = chưa có.
Kiểm bằng Playwright (`khung/_thu/chay.js`, `_thu/dbg2.js`) ở 390×844 và 1280×800, sáng/tối, VI/UZ, với `window.claude` giả lập (sample, db, user, tts). Ngày 20/12/2026.

Tổng quát: **Ngang 27 · Hơn 5 · Kém 10 · Thiếu 10** (trên 52 mục; "Thiếu dữ liệu" tính là Thiếu). Lớp I gần đủ; Lớp II/III có bộ khung chạy được, phần "đánh bóng" của mẫu (biên tập slide, 13 chủ đề, giáo án mẫu viết tay, dẫn nhập đa phương tiện) chưa có.

## Nền
| Tính năng | Mẫu | Khung | Ghi chú |
|---|---|---|---|
| Kích thước mã | app.js 436 KB + nội dung JS 600 KB viết tay | **201 KB** một trang gộp, dữ liệu tách JSON | **Hơn** – cuốn mới không cần viết mã |
| Song ngữ VI/UZ | ✓ | ✓ | Ngang |
| Sáng/tối/tự động | ✓ | ✓ | Ngang |
| Điều hướng hash `#bài/trang` | ✓ | ✓ | Ngang |
| Lưu máy + db `data/users/<uid>` gộp theo id | ✓ | ✓ | Ngang |
| Trợ giúp ❓ theo vai, hướng dẫn từng bước | ✓ (32 bài) | ✓ `help.js` nguyên bản, 14 bài | Kém (ít bài) |
| Hai bản sách / lớp học | ✓ (F) | cờ `--ban sach|lop` | Kém – chưa có liên kết chéo hai URL |
| Phân quyền GV = `canEdit()` | ✓ | ✓ | Ngang |

## Lớp I — Giáo trình số
| Tính năng | Mẫu | Khung | Ghi chú |
|---|---|---|---|
| Văn bản đọc lại | ✓ | ✓ 3 131 khối / 26 bài từ dữ liệu V1 | Ngang |
| Trang gốc (ảnh) + lớp phủ | ✓ geo theo dòng | ✓ geo **ước** từ bbox khối | Kém – vị trí tô trên ảnh lệch vài chữ với văn xuôi; cần V1 xuất bbox từng dòng |
| Chọn chữ trên ảnh trang (chạm/kéo) | ✓ | ✓ | Ngang |
| Đánh dấu 3 màu + ghi chú | ✓ | ✓ (nhãn màu do gói đặt) | Ngang |
| Lớp bật/tắt (đánh dấu, thuật ngữ, nghe, ✦, bản dịch) | ✓ | ✓ | Ngang |
| Chú thích cuối trang bấm được | ✓ | ✓ (199 chú thích) | Ngang |
| Thuật ngữ gạch chân bấm xem | ✓ (AI tạo) | ✓ từ chú thích sách (199) | **Hơn** – nguồn là sách, không phải AI |
| Nghe đọc 🔊 | ✓ | ✓ (tts / Web Speech) | Ngang |
| Giải nghĩa AI, dịch AI có nhãn | ✓ | ✓ | Ngang |
| Bản dịch tiếng Việt có sẵn theo trang | ✓ langx.js 55 KB | khung đọc `vi.json` | Thiếu dữ liệu (khung sẵn sàng) |
| Nhãn mục sách dịch sang Việt | ✓ | ✓ (gói văn học) | Ngang |
| Sổ tay theo bài + tải .md | ✓ | ✓ | Ngang |
| Nhật ký | ✓ | ✓ | Ngang |
| Thẻ ôn có lịch 1→3→7→16→35 | chỉ Falsafa | ✓ | **Hơn** so với Adabiyot 11 |
| Tìm kiếm toàn sách | ✓ | ✓ có tô từ khoá | Ngang |
| Phụ lục: trục thời gian, thuật ngữ | ✓ | ✓ (16 mốc, 199 thuật ngữ) | Ngang |
| Phụ lục: sổ lý luận, giá sách mở rộng, dự án & nhóm | ✓ | — | Thiếu |
| Đối chiếu nguồn trong sách (Kiểm định) | — | ✓ khung đọc `doi-chieu.json` | **Hơn** (chờ dữ liệu V1) |
| Hoạt động của sách thành ô trả lời tại chỗ | ✓ 26 KB + actvi.js | — (chỉ "Viết và nhận phản hồi" chọn câu hỏi) | Thiếu |
| QR NXB mở video/audio | ✓ | — (V1 đã có 21 QR) | Thiếu |
| Đọc xong / tiến độ | ✓ | ✓ | Ngang |

## Lớp II — Lớp học số
| Tính năng | Mẫu | Khung | Ghi chú |
|---|---|---|---|
| Giáo án 6 giai đoạn + chip phương pháp + lời dặn GV | ✓ | ✓ (ma trận MX của mẫu) | Ngang |
| Thước ASLEM P01–P07, nhóm phương pháp | ✓ | ✓ | Ngang |
| Lưu giáo án theo lớp / chung | ✓ | ✓ `cfg/plan-<bài>[@lớp]` | Ngang |
| Dàn slide sinh từ giáo án | ✓ | ✓ 22 slide/bài | Kém – nội dung slide đơn giản hơn |
| Giáo án mẫu viết tay mỗi bài | ✓ 410 KB | khung đọc `lessons.json` (kết xuất chung) | Thiếu dữ liệu |
| Biên tập dàn slide (thêm, sắp xếp, nhập) | ✓ | — | Thiếu |
| Trình chiếu + phím tắt + màn đen | ✓ | ✓ | Ngang |
| Chủ đề / chuyển cảnh / hiệu ứng | 13 / 9 / 5 + phông, nền ảnh | 4 / 4 / — | Kém |
| Lớp trực tiếp: mã + QR, checkpoint, rẽ nhánh | ✓ | ✓ (live.js nguyên bản) | Kém – chưa thử với room thật |
| Màn giáo viên "tàu điện" | ✓ | ✓ (live.js) – bản đồ một tuyến | Kém |
| Nhật ký lộ trình sau tiết | ✓ | — | Thiếu |
| Hộp câu hỏi (ẩn danh/ghi tên) + trả lời | ✓ | ✓ | Ngang |
| Bài nộp + nhận xét | ✓ | ✓ | Ngang |
| Bức tường lớp, FAQ | ✓ | — | Thiếu |
| Seminar bàn tròn (Falsafa) | F | — | Thiếu (thuộc gói triết) |

## Lớp III — Trải nghiệm AI
| Tính năng | Mẫu | Khung | Ghi chú |
|---|---|---|---|
| 7 con đường neo vào đoạn văn, GV bật/tắt/thêm | ✓ | ✓ | Ngang |
| Ba nguyên tắc chèn mọi lời gọi AI | ✓ | ✓ (gói) | Ngang |
| Nhân vật AI có nhãn mô phỏng + cổng "đã đọc" | nhãn ✓ | ✓ + cổng đã đọc | **Hơn** (nguyên tắc 1 kiểm được) |
| Hai cách đọc diễn cảm (P03) | ✓ | ✓ (2 tốc độ) | Kém – chưa có giọng/nhịp khác nhau thật |
| Viết + phản hồi theo 4 tiêu chí, không viết hộ | ✓ | ✓ | Ngang |
| AI gợi ý kế hoạch con đường cho GV | ✓ | — | Thiếu |
| Dẫn nhập "Bước vào thế giới" GV thêm hình/video | ✓ 25 KB | — | Kém (chỉ AI dựng khung cảnh bằng lời) |
| Bản đồ nhân vật | — | khung đọc `characters.json` (danh sách) | Kém – chưa vẽ sơ đồ quan hệ |

## Việc tiếp theo đề xuất (theo thứ tự lợi ích)
1. V1 xuất bbox từng dòng → geo chính xác (Trang gốc lên "Ngang").
2. Hoạt động của sách → ô trả lời tại chỗ (dùng `label.kind` của V1: `nhiem_vu`, `suy_ngam`, `thao_luan`…).
3. QR NXB (dữ liệu V1 đã có) + dẫn nhập đa phương tiện của GV (cần capability `assets`).
4. Biên tập dàn slide, thêm chủ đề; nhật ký lộ trình.
5. Gói triết học (`goi/triet-hoc/`) để thử khung với Falsafa.
