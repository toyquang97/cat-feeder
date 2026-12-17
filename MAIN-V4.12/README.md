# Cat Feeder MAIN V4.12 · KiCad 10

[Project KiCad](Main/CatFeeder_V4.kicad_pro) · [Schematic màu](Preview/CatFeeder_V4.pdf) · [PCB](Main/CatFeeder_V4.kicad_pcb) · [Layout hai lớp](Preview/Layout.pdf) · [Ảnh TOP](Preview/Main_top.png) · [Ảnh BOT](Preview/Main_bottom.png) · [BOM](Assembly/Main_BOM.csv)

**FB2 được lắp ngay.** Khi bật nguồn chính 12 V, hai cầu H đã có nguồn. Thử logic lần đầu với CN5, CN6 và cuộn J102 rút rời. Dùng nguồn giới hạn dòng. Ngắt điện trước khi thay đổi các kết nối.

MAIN có hai lớp đồng, kích thước 80 × 100 mm, dày danh định 1,6 mm. Toàn bộ 252 linh kiện lắp trên TOP. Mặt BOT có đường đồng và via, không có linh kiện hoặc kem hàn. Khe microSD đã bỏ. Giữ nguyên giắc và lỗ bắt vít, kể cả P2 ở góc trên trái. INTERFACE V3.8 không thay đổi.

## Điểm mới của MAIN 4.12

| Khối | Đã thay đổi | Cần kiểm tra trên mẫu |
|---|---|---|
| Nguồn motor | [FB2 0805](https://www.lcsc.com/product-detail/C2880069.html) lắp trên TOP nối PVDD với MVDD của U8/U9. | Đo TP1, C50, xung đóng cắt và nhiệt. 4 A là định mức hạt ferrite. |
| Khóa motor | Giữ ngưỡng 80 mA mỗi kênh và ACK từ ESP. Thêm U22, R153, R154, D12, C96, C97 để tự khóa cả hai sau một khoảng thời gian. | Đo ngưỡng, độ trễ, thời gian chạy thực và trạng thái khi ESP treo. |
| Cộng hưởng RFID | J102 cho cuộn ngoài 721 µH. C105 1 nF, C140 và C141 mỗi tụ 470 pF NP0 3 kV, đều lắp máy. | Đo lại cộng hưởng với cả dây và vỏ. Xác nhận dòng RF, điện áp và nhiệt độ. |
| USB-C | [R150 10 kΩ và R151 12,7 kΩ](https://docs.espressif.com/projects/esp-usb/en/latest/esp32s3/usb_device.html#self-powered-device) đưa mức VBUS về GPIO6, khoảng 2,80 V khi VBUS bằng 5 V. | USB-C dùng để truyền dữ liệu, MAIN cần nguồn riêng. Đo điện áp GPIO khi chỉ cắm USB. |
| RTC | INT/SQW của DS3231 qua GPIO9, R47 kéo lên 3,3 V. | Kiểm tra báo thức, pin dự phòng và đánh thức máy. |
| LCD | Reset qua U21.P3 tới P2.21, R152 kéo lên 3,3 V. Hai điểm đo I²C TP16 và TP17 đã dời. | Nạp firmware phù hợp trước khi cắm cơ cấu. Firmware cũ có thể điều khiển nhầm GPIO9. |

## Hồ sơ lắp mẫu

- [BOM báo giá](Assembly/BOM_QUOTE.csv) có 118 nhóm. [BOM lắp](Assembly/Main_BOM.csv) và [tọa độ mm](Assembly/Main_positions_mm.csv) cùng có 252 dòng linh kiện. Chỉ C9 là DNP. [Danh sách đầy đủ](Checks/BOM.csv) gồm cả điểm đo, lỗ, pad dây.
- **Xác nhận mua C140 và C141 trước khi đặt PCBA.** Hai tụ [Holy Stone C1808N471J302T](https://www.holystone.com.tw/downloads/files/data_sheet/HVC_data_sheet.pdf#page=15) chưa có mã JLCPCB đã xác minh. Yêu cầu xưởng tra theo MPN hoặc nhận linh kiện ký gửi. Cả hai vẫn có tọa độ và kem hàn. Xem [ghi chú mua hàng](Assembly/Sourcing.csv).
- [Gerber và khoan](Gerber/Main_V4.12_Gerber.zip) · [Stencil TOP](Assembly/Main_V4.12_TOP_Stencil.zip). P1 và J101 xuyên lỗ. Xác nhận quy trình cho 4 via tản nhiệt bên trong pad 17 của U2, chiều quay linh kiện và dấu chân 1 trên bản xem trước của xưởng.
- [Vật tư ngoài PCBA](Assembly/Accessories.csv) gồm nguồn, công tắc, bộ dây, cáp panel, cuộn, pin và [anten ngoài cho module 1U](https://www.espressif.com/sites/default/files/documentation/esp32-s3-wroom-1_wroom-1u_datasheet_en.pdf#page=44) nếu dùng Wi-Fi/BLE. [Mã hai giắc và cáp](Assembly/BOM_FFC24.csv).
- [Ảnh đường TOP](Preview/Routing_TOP.png) · [BOT](Preview/Routing_BOT.png) · [SCLK](Preview/SCLK.png) · [Cận cảnh P2](Preview/P2_FFC24.png) · [Góc nghiêng](Preview/P2_Side.png). Layout xem từ TOP, ẩn mảng đồng GND. PCB và Gerber có đổ GND đầy đủ.
- [Báo cáo kiểm tra](Checks/Main.qa.txt) · [ERC](Checks/ERC.rpt) · [DRC](Checks/DRC.rpt) · [Cơ khí](Checks/Main.3D.txt) · [Phiếu thử chưa đo](Checks/Bench.csv). Khe nhỏ nhất giữa các mô hình là 0,231 mm tại BAT1 và R66. Cần kiểm tra dung sai, đầu dây và vỏ.

## Nguồn, motor và chương trình

J101 nhận 12 V DC ổn áp, tâm dương. Công tắc duy trì đóng CN1.3 về CN1.1 hoặc CN1.4 để bật máy. Xác minh TP1, TP4 và TP6 trước khi nối tải. Không cấp 12 V vào P1 hay cổng USB.

[Khóa motor](Motor/README.md) · [Mạch bảo vệ](Motor/Guard_80mA.pdf)

Dòng qua shunt tăng từ 20 lên 100 mA cho thời gian khóa ước tính 30,1 ms. Dưới ngưỡng, U22 đưa chốt về trạng thái khóa sau khoảng 1,18 giây từ cạnh lên U18.Q nếu C96 đã xả hết. Thời gian có thể giảm còn khoảng 0,99 giây nếu mở lại sau 250 ms theo mô hình D12 có điện áp thuận 0,45 V. Dung sai, điện dung thực, nhiệt độ, rò và điện áp cấp làm thay đổi các mốc này. Thời gian dừng cơ khí phụ thuộc quán tính. Phải xác minh ngoài máy trước khi cho cơ cấu hoạt động gần vật nuôi.

Gói này chỉ chứa phần cứng. Firmware điều khiển được quản lý riêng. Khi thử, xác nhận chiều motor, công tắc hành trình và trạng thái khóa trước khi gắn cơ cấu.

## Kiểm tra RFID

C105, C140 và C141 tổng cộng 1.940 pF. Kể cả khoảng 9,95 pF của nhánh lấy mẫu, cộng hưởng lý tưởng với 721 µH là 134,23 kHz. **Tầm đọc 30–40 cm chưa đo.** CAL và SCAN chỉ dùng khi motor dừng và đang khóa. CAL chỉnh mức kích qua pha, không bù được cuộn hoặc tụ sai. J102 có thể có điện áp RF cao. Dùng tải thử, thiết bị đo và cách điện phù hợp.



## Cắm cáp sang panel

- MAIN P2 dùng [Hirose FH12-24S-0.5SVA(54)](https://www.hirose.com/en/product/p/CL0586-0814-9-54), [C3169218](https://www.lcsc.com/product-detail/C3169218.html). Để hàng DRAWER và FEED ở trên như ảnh TOP. So với V4.11, P2 đã xoay 180°. Chân 1 nằm bên trái, cạnh dấu tam giác. Cắm từ trên xuống. Mặt đồng hướng về phía cổng USB, quay ra xa lẫy đen. Tâm P2 cách mép trái 10,25 mm và mép trên 8,80 mm. Thân giắc cao khoảng 5,5 mm. Chừa khoảng trống phía trên cho đầu gia cường, thao tác lẫy và cung uốn.
- INTERFACE V3.8 P1 giữ [Hirose FH12-24S-0.5SH(55)](https://www.hirose.com/en/product/p/CL0586-0521-0-55), cắm ngang, mặt đồng hướng xuống PCB. Xem [hình chân và hướng tiếp điểm Hirose, trang 10 và 18](https://www.hirose.com/product/document?clcode=&documentid=D31648_en&documenttype=Catalog&lang=en&productname=&series=FH12).
- Cáp FFC 24P bước 0,50 mm, đầu dày 0,30 mm, **Type D**, hai đầu lộ đồng ở hai mặt đối nhau. Mã [Molex 15266-0258](https://www.molex.com/en-us/products/part-detail/152660258) dài 127 mm dùng làm mẫu. Chốt chiều dài sau khi đo trong vỏ. Kiểm tra lại hướng cắm và khoảng trống khi lắp. Vị trí P2 đã thay đổi nên cần đo lại chiều dài dây.
- Theo [bảng chân](Checks/FFC24.csv), P2.1 sang P1.1 và P2.4 sang P1.4. Mạch âm thanh đi từ U5.9 GPIO16 qua lõi 4 tới U2.9 ES8311. Nếu dùng cáp cùng mặt, chân 4 sang chân 21 RST_LCD. Hai đầu 1 và 24 đều nối 5 V nên đo điện áp tại đây không xác định được chiều.
- Ngắt cả nguồn chính và nguồn nạp trước khi cắm hoặc rút. Trước khi cấp điện, đo thông mạch qua cáp tại P2.4 và P1.4, kiểm tra P2.4 không chập sang P1.21. Kiểm tra riêng từng lõi cáp rời với đồ gá nếu cần phân biệt các chân chung nguồn. Đối chiếu [đường đồng MAIN](Checks/Main.copper.csv) và [đường đồng INTERFACE](Checks/Interface.copper.csv). Chưa thử cáp hay vỏ thật.

## Đấu giắc

Cầm MAIN như ảnh, nhìn từ phía linh kiện với hàng giắc hai chân ở cạnh trên. Hai cụm dùng cùng thứ tự như V4.10.

| Cụm | Giắc | Đầu dây | Chân điều khiển hoặc đọc |
|---|---|---|---|
| DRAWER | CN8 · LS1 | Công tắc ngăn kéo 1 | U11.D, chân 14 |
| DRAWER | CN11 · LS2 | Công tắc ngăn kéo 2 | U11.E, chân 3 |
| DRAWER | CN6 · M2 | Motor ngăn kéo 12 V | GPIO42/41, dòng GPIO2, TP10 |
| FEED | CN5 · M1 | Motor cấp thức ăn 12 V | GPIO40/39, dòng GPIO1, TP9 |
| FEED | CN13 · LS3 | Công tắc phần cấp thức ăn | U11.F, chân 4 |

Đây là quy ước cho firmware mới. Chưa biết chiều mở/đóng của bộ dây cũ. Để hai giắc motor rời khi kiểm tra trạng thái công tắc. Xác nhận chiều trên đồ gá rồi dùng SETUP trong firmware. LS dùng tiếp điểm khô giữa chân 1 tín hiệu và chân 2 GND. Hai chân motor đều là ngõ ra cầu H. Cùng loại giắc 2P nên vẫn có thể cắm nhầm. Đánh dấu dây theo chữ in trên bo.

## Ba cảm biến IR

Nhìn từ mặt TOP, giữ P2 ở góc trên trái. Ba giắc nằm dọc cạnh phải. [Cận cảnh 3 giắc IR](Preview/IR_connectors.png) · [Hình đấu dây](Preview/IR_Wiring.png) · [Schematic trang 6](Preview/Sensors.png) · [Bảng giắc](Checks/Harness.csv)

| Vị trí | Giắc | Tên trên bo | Chân trên | Chân giữa | Chân dưới | Ngõ vào U11 |
|---|---|---|---|---|---|---|
| Trên | CN9 | IR DRAWER FOOD | 3 · +5 V | 2 · GND | 1 · SIG | C · chân 13 |
| Giữa | CN10 | IR DISPENSER | 3 · +5 V | 2 · GND | 1 · SIG | B · chân 12 |
| Dưới | CN12 | IR CAT | 3 · +5 V | 2 · GND | 1 · SIG | A · chân 11 |

- **CN9 · IR DRAWER FOOD** kiểm tra còn thức ăn trong ngăn kéo. Công tắc vị trí ngăn kéo vẫn là LS1 và LS2.
- **CN10 · IR DISPENSER** kiểm tra còn hạt ở độ cao đặt cảm biến trong hộp cấp. Cảm biến này không đếm số hạt đã rơi.
- **CN12 · IR CAT** phát hiện vật ở vùng mèo tiếp cận. Để nhận diện thẻ của từng con, dùng đầu đọc RFID.

Thứ tự bit 2, 1, 0 lần lượt là DRAWER_FOOD, DISPENSER_FOOD, CAT_PRESENT. Kiểm tra bằng lệnh CHECK khi thử từng cảm biến. Mức 1 chỉ có nghĩa là có thức ăn hoặc có vật sau khi đã xác nhận cực tính và vị trí lắp.

Các đường tín hiệu tương ứng IR_DET1, IR_DET2 và IR_DET3 theo thứ tự trên. Giữ nguyên chân và kết nối điện. Tín hiệu đi qua bộ đệm U15 và thanh ghi U11. Thứ tự trên hình là phía PCB. Ngắt điện, đối chiếu chân 1 trên đầu dây và đầu cảm biến trước khi cắm. Không suy đoán theo màu dây.

## Giắc nạp P1

| Chân | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| MAIN | RX | TX | CHIP_PU | IO0 | GND | 5V_PROG |

Cấp 5 V ổn áp vào chân 6 khi nạp, dùng chung GND. Từ 5V_PROG qua D11 đến đầu vào U4. D10 cấp cùng đầu vào này từ đường 5 V chính. U4 hạ xuống 3,3 V. **Mức tín hiệu chân 1–4 vẫn là 3,3 V.** Kiểm tra mức TX của bộ nạp. Nếu TX phát 5 V, cần đổi mức trước khi nối. Nguồn nạp chỉ dùng cho logic, không chạy motor. Khi có nguồn chính, có thể ngắt dây cấp nguồn từ bộ nạp.
