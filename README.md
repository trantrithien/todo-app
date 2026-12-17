# Todo App

Ứng dụng quản lý công việc cho việc học và việc làm, viết bằng Vite + React, dữ liệu lưu trong localStorage (khóa `todos`).

Chức năng: thêm, hoàn thành, xóa, lọc, đếm việc còn lại; hạn chót và nhãn quá hạn; môn học và lọc theo môn; mức ưu tiên và sắp xếp; sửa tên bằng bấm đúp; bộ đếm ký tự; tìm kiếm không cần dấu; dọn việc đã xong; đồng hồ Pomodoro 25/5 phút; thống kê 7 ngày; xuất và nhập file JSON.

## Lệnh

```bash
npm ci              # cài đúng phiên bản trong package-lock.json
npm run dev         # chạy thử trên máy
npm test            # unit test và test giao diện (Vitest)
npx playwright install chromium   # chỉ cần chạy một lần
npm run test:e2e    # E2E bằng Playwright, tự build và bật website ở cổng 4173
npm run build       # build ra thư mục dist
```

CI nằm ở `.github/workflows/ci.yml`. Báo cáo nằm ở `docs/BAO_CAO.md`.
