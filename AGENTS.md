# Quy ước dự án (AGENTS.md)

Tham khảo bố cục tại `docs/design/rooms.png` và `docs/design/my-bookings.png` (chỉ tham khảo giao diện, không sao chép dữ liệu mẫu).

1. **Màu chủ đạo `#b3121b`**: Dùng đỏ `#b3121b` cho thương hiệu `"Đặt phòng họp"`, các nút chính (`"Đặt phòng này"`, `"Đặt phòng"`) và mục điều hướng đang chọn (chữ `#b3121b` kèm gạch chân dưới `#b3121b`).
2. **Điều hướng thống nhất, không đăng nhập**: Thanh tiêu đề nền trắng gồm `"Đặt phòng họp"` và 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`. Chỉ có một người dùng thử mặc định là `Nam`; không làm đăng nhập, không thêm hồ sơ hay ảnh đại diện người dùng.
3. **Định dạng ngày và giờ**: Hiển thị ngày cho người dùng dạng `DD/MM/YYYY` (ví dụ `14/12/2026`), giờ 24h nối bằng en-dash `HH:MM–HH:MM` (ví dụ `09:00–10:00`), ghép trên thẻ lịch dạng `DD/MM/YYYY · HH:MM–HH:MM`. Trong SQLite và API vẫn lưu ngày chuẩn `YYYY-MM-DD`.
4. **Trình bày bằng thẻ, không dùng bảng**: Danh sách trên cả hai màn `Phòng họp` và `Lịch của tôi` đều hiển thị bằng lưới thẻ (card), không dùng `<table>`.
5. **Màn `Phòng họp` chỉ xem và chọn đặt**: Lấy phòng thật từ `GET /api/rooms`, hiển thị tên phòng, `Sức chứa: <N> người`, các khung giờ `<HH:MM>–<HH:MM> đã đặt` theo ngày đang chọn (mặc định `14/12/2026`, có thể đổi ngày) hoặc `Còn trống cả ngày`, và nút `"Đặt phòng này"`. Bấm `"Đặt phòng này"` chuyển sang màn `Đặt phòng` với phòng đó được chọn sẵn. Không thêm tính năng thêm, sửa, xóa phòng.
6. **Hủy lịch bằng đổi trạng thái, không xóa dòng**: Khi hủy lịch, cập nhật trạng thái bản ghi trong bảng `bookings` thành đã hủy (không chạy `DELETE FROM bookings`) để cuối tháng đếm được số lịch bị hủy. Lịch đã hủy không còn chặn đặt trùng khung giờ đó.
7. **Màn `Lịch của tôi` hiện cả lịch đã hủy**: Hiển thị lịch của `Nam` gồm cả lịch `Đã đặt` (nhãn xanh lá) và `Đã hủy` (nhãn xám). Nút `"Hủy lịch"` chỉ hiển thị trên thẻ `Đã đặt`, không hiển thị trên thẻ `Đã hủy`.
8. **Xác nhận trước khi hủy**: Bấm `"Hủy lịch"` phải hỏi lại ngay trên thẻ bằng nút `"Chắc chắn hủy"` và `"Giữ lại"` (không hủy ngay lập tức, không dùng `window.confirm()`).
9. **Tiếng Việt và dữ liệu thật**: Toàn bộ nhãn, nút và thông báo lỗi bằng tiếng Việt. Không chép tên phòng, ảnh hay dữ liệu giả trong `docs/design/` (như `"Ôn tập sprint"`) vào mã nguồn.
10. **Giữ nguyên màn `Đặt phòng` và build sạch**: Màn `Đặt phòng` cũ vẫn đặt lịch, chặn trùng giờ (chỉ xét lịch chưa hủy) và giữ dữ liệu sau khi tải lại trang; chạy `npm run build` đạt và không đưa `node_modules/`, `dist/`, `server/data.db` lên Git.
