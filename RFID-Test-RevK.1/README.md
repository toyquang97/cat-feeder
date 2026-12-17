# RFID12V Rev K.1 · Bo thử RFID độc lập

[Project KiCad 10](Hardware/RFID12V.kicad_pro) · [Schematic](Hardware/RFID12V.kicad_sch) · [PCB](Hardware/RFID12V.kicad_pcb) · [Ghi chú thiết kế](Hardware/README.md)

Bo thử 12 V dùng ATtiny1616 và anten ngoài nối vào J2. Kích thước 55 × 50 mm, hai lớp đồng, linh kiện mặt TOP. Bo thử giữ nguyên cấu hình tụ của Rev K.1. C41 để trống. Cấu hình 721 µH của MAIN V4.12 dùng bộ tụ riêng.

## Sản xuất và lắp ráp

- [Gói đặt bo](RFID12V-MANUFACTURING.zip) gồm Gerber, file khoan, BOM và CPL.
- [BOM](Assembly/JLCPCB-BOM.csv) · [Tọa độ đã hiệu chỉnh](Assembly/JLCPCB-CPL.csv) · [Lưu ý khi đặt bo](Assembly/ORDER-NOTES.txt)
- [Kiểm tra schematic](Hardware/Checks/ERC.rpt) · [Kiểm tra PCB](Hardware/Checks/DRC.rpt)

Tải cả nhánh để giữ đúng đường dẫn thư viện và mô hình 3D. Kiểm tra chiều J1 và góc xoay linh kiện trước khi đặt mẫu.

![Mặt linh kiện của bo thử RFID](Hardware/PCB-top.png)
