# Cat Feeder · Phần cứng

[Tải trọn nhánh HW](https://github.com/toyquang97/cat-feeder/archive/refs/heads/HW.zip) · [Xem MAIN và PANEL trong một PDF](MAIN-PANEL.pdf) · [Mở nhánh mô phỏng UI](https://github.com/toyquang97/cat-feeder/tree/UI)

Máy cho ăn gồm **MAIN 4.12U** và **PANEL 3.8T** nối qua FFC 24 chân. **RFID Test K.1** là bo thử độc lập. Cả ba dự án dùng KiCad 10, hai lớp đồng và lắp linh kiện mặt TOP. Firmware và file nạp được giữ riêng.

| [MAIN 4.12U](MAIN-V4.12U/README.md) | [PANEL 3.8T](PANEL-V3.8T/README.md) | [RFID Test K.1](RFID-Test-RevK.1/README.md) |
| --- | --- | --- |
| <img src="MAIN-V4.12U/Preview/Main_top.png" width="245" alt="MAIN 4.12U mặt TOP"> | <img src="PANEL-V3.8T/PANEL_TOP.png" width="285" alt="PANEL 3.8T mặt TOP"> | <img src="RFID-Test-RevK.1/Hardware/PCB-top.png" width="230" alt="RFID test K.1 mặt TOP"> |
| ESP32-S3, nguồn USB-C và 12 V, motor, IR, RFID tích hợp | LCD, 6 phím cảm ứng XW09A, LED, micro và loa | ATtiny1616, đầu đọc 134,2 kHz, anten ngoài |
| [KiCad](MAIN-V4.12U/Main/CatFeeder_V4.kicad_pro) · [Sơ đồ](MAIN-V4.12U/Preview/CatFeeder_V4.pdf) · [PCB](MAIN-V4.12U/Preview/Layout.pdf) · [STEP](MAIN-V4.12U/Preview/MAIN.step) | [KiCad](PANEL-V3.8T/KiCad/CatFeeder_Interface.kicad_pro) · [Sơ đồ](PANEL-V3.8T/PANEL_Schematic.pdf) · [PCB](PANEL-V3.8T/PANEL_PCB.pdf) · [STEP](PANEL-V3.8T/PANEL.step) | [KiCad](RFID-Test-RevK.1/Hardware/RFID12V.kicad_pro) · [Sơ đồ](RFID-Test-RevK.1/Hardware/RFID12V.kicad_sch) · [PCB](RFID-Test-RevK.1/Hardware/RFID12V.kicad_pcb) |
| [BOM](MAIN-V4.12U/Assembly/Main_BOM.csv) · [CPL](MAIN-V4.12U/Assembly/Main_positions_mm.csv) · [Gerber](MAIN-V4.12U/Gerber/Main_V4.12U_Gerber.zip) · [Stencil](MAIN-V4.12U/Assembly/Main_V4.12U_TOP_Stencil.zip) | [BOM](PANEL-V3.8T/Assembly/Interface_BOM_lap.csv) · [CPL](PANEL-V3.8T/Assembly/Interface_SMT_TOP_mm.csv) · [Gerber](PANEL-V3.8T/PANEL_3.8T_Gerber.zip) · [Stencil](PANEL-V3.8T/Assembly/Interface_F_Paste.gtp) | [BOM](RFID-Test-RevK.1/Assembly/JLCPCB-BOM.csv) · [CPL](RFID-Test-RevK.1/Assembly/JLCPCB-CPL.csv) · [Gói đặt bo](RFID-Test-RevK.1/RFID12V-MANUFACTURING.zip) |

## Đấu nối và kiểm tra

- **Nguồn MAIN** – USB-C cấp nguồn cho logic, panel và cảm biến. Motor và công suất RFID cần nguồn 12 V. Xem [sơ đồ nguồn](MAIN-V4.12U/Preview/USB_5V.png) và [phiếu đo](MAIN-V4.12U/Checks/USB_bench.csv).
- **Cáp MAIN và PANEL** – MAIN P2 sang PANEL P1 dùng [FFC Type D 24P 0,5 mm](MAIN-V4.12U/Assembly/BOM_FFC24.csv). Kiểm tra thông mạch khi ngắt nguồn theo [bảng chân](MAIN-V4.12U/Checks/FFC24.csv). Lõi 4 nối P2.4 với P1.4.
- **Cảm ứng** – [R23 và C4](PANEL-V3.8T/PANEL_Touch_TOP.png) lọc nguồn cho U1. Hàn riêng [sáu lò xo K1–K6](PANEL-V3.8T/Assembly/Interface_THT_TOP_mm.csv). Cần [thử phím](PANEL-V3.8T/Checks/Kiem_tra_touch_PANEL_3.8T.pdf) khi có vỏ thật.
- **Ngăn kéo** – CN8 là OPEN SW, CN11 là CLOSE SW. Chân 1 là tín hiệu, chân 2 là GND. Xem [ảnh giắc](MAIN-V4.12U/Preview/Drawer_switches.png) và [bảng dây](MAIN-V4.12U/Checks/Harness.csv).
- **IR** – Nhìn từ TOP, [CN9, CN10 và CN12](MAIN-V4.12U/Preview/IR_Wiring.png) lần lượt kiểm tra thức ăn trong ngăn kéo, hạt trong hộp cấp và mèo đến gần. Thứ tự chân là 1 SIG, 2 GND, 3 +5 V.

MAIN dùng cuộn 721 µH và lắp FB2, C140, C141. Trên bo thử K.1, C41 để trống. Đối chiếu BOM từng bo. Chưa có phép đo xác nhận đọc chip 8 mm ở 30 cm. Kiểm tra điện, cơ khí và khoảng đọc trên mẫu thật trước khi sản xuất hàng loạt.
