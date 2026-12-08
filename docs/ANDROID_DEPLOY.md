# Triển khai SHADOW VILLAGE bằng điện thoại Android

## 1. Website giao diện
Repository: https://github.com/khanhmaivan12-jpg/bo-bai-ma-soi
Frontend dự kiến: https://khanhmaivan12-jpg.github.io/bo-bai-ma-soi/

Trong GitHub trên điện thoại: mở repository → Settings → Pages. Chọn nguồn GitHub Actions nếu workflow Pages đã có; nếu dùng Deploy from a branch, chọn nhánh `main` và thư mục `/(root)`. Chờ trạng thái deployment thành công trong tab Actions. Không coi trang là đã xuất bản chỉ vì commit đã được ghi.

## 2. Máy chủ online
Chế độ nhiều điện thoại cần máy chủ Node.js + Socket.IO đang chạy. GitHub Pages chỉ phục vụ file tĩnh, không chạy được máy chủ game.

1. Mở https://render.com/ bằng trình duyệt Android và đăng nhập.
2. Chọn New → Blueprint, kết nối tài khoản GitHub và chọn repository `khanhmaivan12-jpg/bo-bai-ma-soi`.
3. Render đọc file `render.yaml` ở thư mục gốc; dịch vụ có `rootDir: server`, lệnh build `npm install`, lệnh start `npm start`.
4. Khi được hỏi biến môi trường `CLIENT_ORIGIN`, đặt đúng origin của GitHub Pages, ví dụ `https://khanhmaivan12-jpg.github.io` (không thêm đường dẫn repository). Nếu frontend được phục vụ ở domain khác, dùng domain thực tế.
5. Chờ deploy hoàn tất rồi mở URL Render và thêm `/health`. Kết quả cần là JSON có `"ok": true`.
6. Mở `online.html` trên GitHub Pages, nhập URL máy chủ Render vào ô địa chỉ máy chủ, kết nối, tạo phòng và tham gia bằng thiết bị thứ hai.

## 3. Kiểm thử bắt buộc trước khi chơi đông người
- Mở bằng ít nhất hai điện thoại khác nhau, tốt nhất dùng cả Wi-Fi và dữ liệu di động.
- Tạo phòng, tham gia, chia vai và xác nhận từng người chỉ nhận vai riêng của mình.
- Chạy trọn một ván từ đêm đầu đến điều kiện thắng.
- Làm mới trang hoặc ngắt mạng rồi kiểm tra cách khôi phục. Bản MVP hiện tại chưa có lưu trữ bền vững; phòng có thể mất khi máy chủ khởi động lại.
- Kiểm tra quy tắc từng vai, hòa phiếu, người chơi thoát giữa ván và quyền quản trò.

## 4. Giới hạn hiện tại — cần đọc trước khi phát hành
- Backend MVP giữ phòng trong bộ nhớ; restart có thể làm mất ván.
- Chưa có database, khôi phục phiên đầy đủ hoặc chuyển quyền quản trò tự động.
- Một số hiệu ứng/vai cần quản trò xác nhận; không nên gọi đây là bản phát hành thương mại đã kiểm định.
- Bộ SVG mới là minh họa vector khởi đầu, không phải bộ nhân vật 4K cuối cùng.
- Dùng âm thanh, hình ảnh, phông chữ và thương hiệu chỉ khi có quyền sử dụng phù hợp.

## 5. Tài liệu kỹ thuật
- [README](../README.md)
- [Kiến trúc online](ONLINE_ARCHITECTURE.md)
- [Danh mục vai](ROLES.md)
- [Lộ trình phát hành](ROADMAP.md)
