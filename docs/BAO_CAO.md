# Báo cáo bài thực hành CI/CD

Ảnh chụp đặt trong `docs/images/`. Chỉ ghi số liệu và kết quả thật do chính bạn đo.

## Thông tin

- Họ tên:
- Mã số sinh viên:
- Repo GitHub:
- Website production:

## Phần 1: website và test

| Mức | File | Số test |
|---|---|---|
| Unit | `src/lib/todo.test.js`, `src/lib/pomodoro.test.js` (sau Phần A thêm `src/lib/storage.test.js`) | |
| Giao diện | `src/App.test.jsx` | |
| E2E | `e2e/todo.spec.js` | |

Ảnh `npm test`:

Ảnh `npm run test:e2e`:

## Phần 2: GitHub Actions

Ảnh workflow xanh:

Ảnh pull request bị CI báo đỏ, kèm dòng log chỉ ra test sai:

## Phần 3: bảo vệ nhánh main

Ảnh cấu hình bảo vệ nhánh:

Thông báo khi push thẳng lên main:

Ảnh nút merge bị khóa khi test đỏ:

Danh sách pull request đã merge (ít nhất 3):

## Phần 4: Vercel

- Link một bản preview:
- Link production:
- Thời gian từ lúc bấm merge đến lúc production cập nhật (số đo thật):

## Mở rộng A: Crashlytics

- Ảnh lỗi thử, thời gian chờ thực tế:
- Ảnh issue crash từ dữ liệu hỏng (có mã phiên bản):
- Link pull request sửa lỗi kèm test hồi quy:
- Ảnh lỗi đã bắt sau khi sửa:
- Vì sao test ở Phần 1 không phát hiện lỗi này:
- Nhờ thông tin nào trên Crashlytics mà biết bản sửa đã có hiệu lực:

## Mở rộng B: Analytics

Ảnh DebugView:

Số người đã dùng và số sự kiện thu được:

| Sự kiện | Số lần |
|---|---|
| add_task | |
| task_invalid (empty / too_long) | |
| complete_task | |
| delete_task | |
| change_filter (all / active / done) | |

3 nhận xét và 3 đề xuất:

1.
2.
3.
