# Cat Feeder · Phần cứng

Hai thiết kế **KiCad 10** dùng nguồn 12 V, PCB hai lớp và linh kiện lắp mặt TOP. [Tải trọn nhánh HW](https://github.com/toyquang97/cat-feeder/archive/refs/heads/HW.zip) để giữ đủ thư viện, footprint và mô hình 3D. [Mở nhánh mô phỏng UI](https://github.com/toyquang97/cat-feeder/tree/UI).

| [MAIN V4.12](MAIN-V4.12/README.md) | [RFID Test Rev K.1](RFID-Test-RevK.1/README.md) |
| --- | --- |
| <img src="MAIN-V4.12/Preview/Main_top.png" width="340" alt="Mặt TOP của MAIN V4.12"> | <img src="RFID-Test-RevK.1/Hardware/PCB-top.png" width="340" alt="Mặt TOP của RFID Test Rev K.1"> |
| **80 × 100 mm** · ESP32-S3 | **55 × 50 mm** · ATtiny1616 |
| Bộ điều khiển máy cho ăn, hai motor, ba ngõ IR, cáp FFC 24 chân và RFID tích hợp | Bo thử riêng cho đầu đọc RFID 134,2 kHz và cuộn anten ngoài |
| [Project](MAIN-V4.12/Main/CatFeeder_V4.kicad_pro) · [Schematic màu](MAIN-V4.12/Preview/CatFeeder_V4.pdf) · [Layout](MAIN-V4.12/Preview/Layout.pdf) | [Project](RFID-Test-RevK.1/Hardware/RFID12V.kicad_pro) · [Schematic](RFID-Test-RevK.1/Hardware/RFID12V.kicad_sch) · [PCB](RFID-Test-RevK.1/Hardware/RFID12V.kicad_pcb) |
| [BOM](MAIN-V4.12/Assembly/Main_BOM.csv) · [Tọa độ](MAIN-V4.12/Assembly/Main_positions_mm.csv) · [Gerber](MAIN-V4.12/Gerber/Main_V4.12_Gerber.zip) · [Stencil](MAIN-V4.12/Assembly/Main_V4.12_TOP_Stencil.zip) | [BOM](RFID-Test-RevK.1/Assembly/JLCPCB-BOM.csv) · [CPL](RFID-Test-RevK.1/Assembly/JLCPCB-CPL.csv) · [Gói đặt bo](RFID-Test-RevK.1/RFID12V-MANUFACTURING.zip) |

## Đấu dây MAIN

Nhìn từ TOP với P2 ở góc trên trái. Cả ba giắc IR có chân 1 SIG, chân 2 GND và chân 3 +5 V.

| Từ trên xuống | Nhãn in trên PCB | Chức năng |
| --- | --- | --- |
| CN9 | IR DRAWER FOOD | Kiểm tra thức ăn trong ngăn kéo |
| CN10 | IR DISPENSER | Kiểm tra còn hạt trong hộp cấp |
| CN12 | IR CAT | Phát hiện mèo đến gần |

[Hình đấu dây IR](MAIN-V4.12/Preview/IR_Wiring.png) · [Bảng giắc motor và công tắc](MAIN-V4.12/Checks/Harness.csv) · [Sơ đồ chân FFC](MAIN-V4.12/Checks/FFC24.csv)

## Trước khi đặt mẫu

- **MAIN V4.12** lắp FB2 và cả hai tụ C140, C141 cho cuộn 721 µH. Đối chiếu [ghi chú mua linh kiện](MAIN-V4.12/Assembly/Sourcing.csv) trước khi đặt lắp.
- **RFID Test Rev K.1** dùng cấu hình tụ riêng, C41 để trống. Đọc [lưu ý đặt bo](RFID-Test-RevK.1/Assembly/ORDER-NOTES.txt).
- Kiểm tra KiCad chỉ xác nhận thiết kế trên máy tính. Ngưỡng cắt motor và tầm đọc RFID cần đo trên mẫu thật. Xem [phiếu kiểm tra MAIN](MAIN-V4.12/Checks/Bench.csv).

Firmware của hai bo được giữ riêng. Nhánh này không chứa mã nguồn firmware hoặc file nạp.
