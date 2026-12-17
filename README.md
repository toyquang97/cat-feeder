# Cat Feeder · UI

Mô phỏng giao diện máy cho mèo ăn trên trình duyệt. Bạn có thể thử các nút bấm, tạo lịch cho ăn và chuyển giữa các màn hình mà không cần kết nối bo mạch.

**[Tải bản mô phỏng](https://github.com/toyquang97/cat-feeder/archive/refs/heads/UI.zip)** · [Sơ đồ màn hình](SCREEN_FLOW_REPORT.md) · [Thiết kế phần cứng](https://github.com/toyquang97/cat-feeder/tree/HW)

## Chạy thử

Giải nén và mở **cat feeder.html** bằng trình duyệt. File này chạy trực tiếp, không cần cài Node.js. Dùng các nút **UP**, **DOWN**, **OPEN** và **SETUP** trên mô hình để thử điều hướng.

Lịch, hồ sơ mèo, lịch sử, trạng thái chăm sóc và cài đặt được lưu trong `localStorage` của trình duyệt. Thay đổi trong mô phỏng không tác động tới máy thật.

## Sửa và kiểm thử

Bản này đã được kiểm tra với Node.js 24. Chạy các lệnh sau từ thư mục gốc của nhánh `UI`.

```sh
npm ci
npm run build
npm run test:smoke
```

- [cat feeder.js](cat%20feeder.js) chứa các màn hình và logic React.
- [cat feeder.entry.jsx](cat%20feeder.entry.jsx) khởi động ứng dụng.
- [build-standalone.mjs](build-standalone.mjs) đóng gói mã vào [cat feeder.html](cat%20feeder.html), giữ nguyên khung màn hình 64,14 × 21,28 mm.
- [smoke-test.mjs](smoke-test.mjs) kiểm tra hiển thị và điều hướng bằng các nút.

Sau khi sửa mã nguồn, chạy lại build và kiểm thử, rồi commit cả file HTML để bản mở trực tiếp theo kịp mã nguồn.
