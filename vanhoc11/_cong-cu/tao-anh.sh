#!/usr/bin/env bash
# Dựng lại ảnh trang (pages/pNNN.webp, rộng 1200 px, q70) và hình cắt (img/) từ PDF giáo trình.
# Dùng khi ảnh không có trong git (tổng > 90 MB) hoặc cần làm lại.
#   bash vanhoc11/_cong-cu/tao-anh.sh <giao-trinh.pdf>
set -euo pipefail
PDF="${1:?cần đường dẫn PDF}"
GOC="$(cd "$(dirname "$0")/.." && pwd)"
python3 -I "$GOC/_cong-cu/trich.py" --pdf "$PDF" --out "$GOC" --book-id "$(basename "$GOC")" \
  --title "Adabiyot 11-sinf (Văn học 11)" --page-width 1200 --quality 70
du -sh "$GOC/pages" "$GOC/img"
