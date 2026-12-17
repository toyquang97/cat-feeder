# RFID12V 55 × 50 mm, 2 lớp đồng

Mở [RFID12V.kicad_pro](RFID12V.kicad_pro) bằng KiCad 10. Bo dày 1,6 mm. Linh kiện nằm ở mặt Top. J5 RX TEST và J7 UART thẳng hàng, kéo lên 2,5 mm để chừa mép dưới cho đi dây. Hai pad đầu anten J2 cùng trục, cách **7,62 mm**. Pad vuông là **chân 1 / COIL_A**, pad tròn là **chân 2 / TANK**. Bốn vị trí tụ cao áp C8/C5/C40/C41 thẳng hàng. C41 là vị trí trim DNP.

[Ảnh 3D mặt Top](PCB-top.png) · [ERC](Checks/ERC.rpt) · [DRC](Checks/DRC.rpt)

## Jack nguồn 12 V

J1 dùng jack ngang **Würth 694106301002** cho phích **5,5 × 2,1 mm**, miệng hướng ra mép trái. Chân 1 là **dương ở tâm**, chân 2 là **GND ở vỏ**, chân 3 là chân công tắc và để NC. Mã JLCPCB **C5441017** lắp xuyên lỗ. Nhánh motor lấy điện từ cặp dây riêng tại adapter. [Datasheet](https://www.we-online.com/components/products/datasheet/694106301002.pdf) · [JLCPCB](https://jlcpcb.com/partdetail/WurthElektronik-694106301002/C5441017)

## Chân cắm

Thứ tự theo số chân khi nhìn mặt Top. Pad vuông là chân 1.

| Cụm | Các chân |
|---|---|
| J2 ANT | 1 COIL_A (dưới), 2 TANK (trên) |
| J3 UPDI | UPDI, 5V tham chiếu, GND |
| J4 báo có tag | OUT open-drain, GND |
| J5 RX TEST | DATA, ENV, AMP, GND |
| J6 RF DEBUG | CLK, GND |
| J7 UART | GND, TX của bo, RX của bo, 3V3 lấy từ host |

Silkscreen khoanh riêng J2–J7. Đây là các pad nối dây hoặc lắp đầu cắm theo nhu cầu. J1 có viền của footprint jack.

## Đi dây

Đã đi hết bo hai lớp. Đường cấp 12 V dùng 0,65 mm ở các đoạn chính. Đường 5 V và 3V3 dùng 0,32 mm ở các đoạn chính và thu hẹp sát chân IC. Tín hiệu thường 0,20 mm, xung clock 0,25 mm và đoạn thoát chân nhỏ nhất 0,15 mm. Hai đường Kelvin 0,20 mm đi trực tiếp từ mép trong hai pad R28 về U9. TANK giữ khoảng hở 3 mm, kể cả vùng cấm đồng dưới đường cao áp trên B.Cu. TX_B chạy trên mặt Top với một đoạn chéo dài sau U3 và một đoạn chéo vào dãy tụ tuning. RF_TAP đi thẳng qua D3 và D4, dùng một nhánh xuống R17. COIL_A giữ bề rộng 0,70 mm. GND dùng vùng đồng hai mặt và via nối lớp. Chân 3 U6 nối tới pad tản nhiệt qua vùng đồng Top cục bộ. Via xuyên bo khoan 0,30 mm.

DRC có 0 vi phạm và 0 kết nối hở. ERC và đối chiếu PCB với schematic có 0 lỗi.

## Tần số nguồn và nhiễu

L3 22 µH (APV ANR5040T220M, JLCPCB C7427126) nối sau D1 và lọc cùng C1 470 µF, C2 2,2 µF trước VRAW. Khi đưa nhiễu 138 kHz ở mức 500 mVpp vào nguồn 12 V mô phỏng, thành phần 138 kHz trên VRAW giảm từ 65,6 mVpp xuống 2,04 mVpp, khoảng 30 dB. Anten 26 vòng đọc 3/3 khung FDX-B ở cả hai cấu hình. Mô phỏng xét nhiễu dẫn qua dây nguồn. Khi thử bo mẫu, đo ripple và kiểm tra cắm nóng với adapter thực. [L3](https://jlcpcb.com/partdetail/APV-ANR5040T220M/C7427126) · [Kết quả mô phỏng](Simulation/adapter-138khz-lc.csv)

U7 TPS259540 là eFuse. Nhánh VTX lấy điện qua L2 220 µH và C24 820 µF. Cặp LC có tần số riêng lý tưởng khoảng 375 Hz trước khi tính tải, ESR và DCR. Nhánh 5 V dùng LDO U1 TPS7A4901 từ VRAW. Các khối này không có tần số chuyển mạch để chỉnh. [eFuse TPS2595](https://www.ti.com/product/TPS2595) · [LDO TPS7A49](https://www.ti.com/product/TPS7A49)

Xung anten là 20 MHz chia 149, tức 134,228 kHz. Khi đổi adapter hoặc PWM motor, rà phổ quanh sóng mang và hai vùng biên gần 130,03 và 138,42 kHz. Tần số adapter cần đo dưới tải. Mô hình dùng PWM motor 20 kHz, có hài bậc 7 tại 140 kHz. Nếu sau này chọn nguồn DC/DC có tần số cao hơn, chế độ PWM tần số cố định ở tải nhẹ giúp kiểm soát các thành phần phổ do nguồn tạo ra. [TI về tần số cố định và nhiễu](https://www.ti.com/document-viewer/lit/html/SLVAET8/fixed-frequency-and-noise-control-t6266651-4)

## Linh kiện đã đổi

| Ref | Linh kiện | Ghi chú |
|---|---|---|
| U4 | TLV9062IDGKR, JLCPCB C398356 | VSSOP 3 × 3 mm, 10 MHz RRIO. |
| X1 | Epson SG-8002CA 20 MHz SHB, JLCPCB C390263 | 5 V, 7 × 5 mm, phạm vi −20 đến +70°C. |
| C25 | JVB35V470M8X10, JLCPCB C51018393 | 470 µF / 35 V, Ø8 mm. Dùng chung mã với C1. |
| L2 | APV ANR8040T221M, JLCPCB C54620268 | 220 µH, 8 × 8 mm. Irms 0,81 A và Isat 0,86 A theo hàng thông số thấp hơn của APV. |

U9 giữ INA241A1. INA241B1 C7433256 rẻ hơn, cùng chân và gain, nhưng chưa xác nhận được độ chính xác đo xung cho CAL ở **134,228 kHz**. C24 giữ 820 µF làm tụ dự trữ của VTX. R1/R46 giữ 2512 vì mỗi con tiêu tán khoảng 1,1 W khi dòng anten khoảng 0,48 A RMS. [TLV9062](https://www.ti.com/product/TLV9062) · [Epson SG-8002CA](https://download.epsondevice.com/td/pdf/brief/SG-8002CA_en.pdf) · [APV ANR8040](https://www.apvind.com/public/upload/20240407/3375c395e460caa8519b4d637d9113ce.pdf)

## Model 3D

85 vị trí lắp có model STEP. C41 có model để xem phương án lắp và đang để DNP. J2–J7 là các pad trần. Model jack J1, X1, U6 và tụ cao áp trong thư mục 3D được dựng theo kích thước danh định để kiểm bố trí cơ khí. Các package còn lại dùng thư viện KiCad, gồm VSSOP-8 cho U1 và WSON-8 cho U7. [Würth](https://www.we-online.com/components/products/datasheet/694106301002.pdf) · [Epson](https://download.epsondevice.com/td/pdf/brief/SG-8002CA_en.pdf) · [Microchip](https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/DataSheets/40001893B.pdf) · [Holy Stone](https://www.holystone.com.tw/downloads/series/10000/1000/45/20220530174254_file1.pdf)

## Dữ liệu lắp ráp JLCPCB

Gerber, drill, BOM và CPL nằm trong gói riêng RFID12V-MANUFACTURING.zip. Chọn 5 bo, 2 lớp, 1,6 mm, Economic, lắp mặt Top. BOM gồm 56 mã cho 85 vị trí. J1 cần dịch vụ lắp xuyên lỗ. C41 để DNP. Sau khi sửa PCB, xuất lại Gerber và CPL trước khi đặt bo.

CPL đã được kiểm trên Component Placements của JLCPCB với các mã BOM hiện tại. Khi xuất lại từ KiCad, áp bù góc −90° cho U1–U4, U6, U7 và +180° cho D5, Q1–Q3, U5, U8, U9, rồi quy về 0–360°. Với vị trí và chiều footprint J1 hiện tại, dùng X = 111,000 mm, Y = −56,050 mm, góc 0° trên CPL. Kiểm lại trong preview khi đổi mã linh kiện, footprint hoặc chiều J1.
