# MAIN V4.12 · Khóa motor 12 V theo dòng và thời gian

**Mỗi lần nhả chốt U18 chỉ cho phép một khoảng chạy hữu hạn.** Dòng qua shunt của một trong hai cầu H vượt ngưỡng danh định 80,04 mA đủ lâu sẽ khóa cả hai. Khi dòng thấp, U22 vẫn khóa lại sau khoảng 1,18 giây kể từ cạnh lên của U18.Q nếu C96 đã xả hết. ESP dừng gửi lệnh sớm hơn ở 250 ms. Đây là kết quả tính toán và mô phỏng. Chưa đo thời gian, ngưỡng hoặc lực kẹp trên máy.

[Schematic](Guard_80mA.pdf) · [Chốt](Guard.png) · [Bảng dòng](Current.csv) · [30 ca mô phỏng](Tests.csv) · [Độ nhạy thời gian](Timing.csv) · [Khi chưa xả hết](Rearm.csv)

**FB2 đã lắp trên TOP.** Khi MAIN có nguồn chính, MVDD cấp cho cả U8 và U9. Phải ngắt nguồn khi tháo lắp dây. Rút cả hai motor và cuộn J102 khi thử logic lần đầu. Không dùng tay ghì motor hay thử gần vật nuôi.

## Đường quá dòng

1. R27 và R34 là hai shunt 0,56 Ω. U7 khuếch đại với hệ số 1 + 12,7 kΩ / 330 Ω ≈ 39,485. U17 so sánh hai tín hiệu OC_M1 và OC_M2 tại U7 chân 1 và 7, trước R26 và R33. TP9 và TP10 nằm sau lọc phía ADC.
2. [U19 TLV431B](https://www.ti.com/lit/ds/symlink/tlv431.pdf) cùng R91 và R92 tạo OC_REF ≈ 1,24 × (1 + 4,7 kΩ / 11 kΩ) = 1,7698 V. R90 cấp khoảng 0,70 mA ở 3,3 V. Bỏ qua dòng chân REF trong phép tính danh định.
3. Hai ngõ ra cực máng hở của [U17 TLV9022](https://www.ti.com/lit/ds/symlink/tlv9022.pdf) và một ngõ ra của [U22 TLV9021](https://www.ti.com/lit/ds/symlink/tlv9021.pdf) cùng kéo thấp OC_N khi có lỗi. Chỉ cần một ngõ ra kéo thấp đủ lâu là R94 xả C92, khiến U20.4 kéo chân xóa bất đồng bộ U18.6 xuống LOW.
4. [U18 74LVC1G74](https://assets.nexperia.com/documents/data-sheet/74LVC1G74.pdf) đặt HW_KILL ở chân 3 lên HIGH. Q10 và Q11 kéo thấp FI và BI của cả hai cầu H. R30, R31, R35 và R37 giới hạn dòng nếu ESP vẫn giữ HIGH. Khi dừng, chuyển động cơ khí có thể tiếp tục do quán tính.

| Dòng qua shunt | U7 danh định | Kết quả |
|---:|---:|---|
| 20 mA | 0,442 V | Chạy được trong cửa sổ đã mở |
| 75 mA | 1,658 V | Dưới ngưỡng danh định, vẫn có giới hạn thời gian |
| 80 mA | 1,769 V | Sát ngưỡng, cần đo từng bo |
| 100 mA | 2,211 V | Bước 20 → 100 mA gây khóa sau khoảng 30,1 ms |

Độ nhạy tính được 22,1115 mV/mA. Tính riêng shunt và điện trở khuếch đại 1%, chia áp 0,1% và sai số chuẩn ±6 mV tại 25 °C cho khoảng 77,3–82,9 mA. Sai số bộ so sánh, dòng REF, độ trễ, nhiệt độ, sụt mass, dòng tự dùng của driver và PWM chưa được cộng vào. Hiệu chuẩn ADC không đổi ngưỡng phần cứng.

## Giới hạn thời gian độc lập với chương trình

- **Bắt đầu khi U18.5 lên HIGH.** ARM_Q nạp C96 = 10 µF qua R153 = 150 kΩ. [U22](https://www.ti.com/lit/ds/symlink/tlv9021.pdf) so sánh TIME_RC ở chân 4 với OC_REF ở chân 3. Khi TIME_RC vượt OC_REF, U22.1 kéo OC_N xuống LOW. Nút này dùng chung đường lọc và chốt với U17. Dao động lặp ở sát ngưỡng, nguồn yếu hoặc lỗi chốt đều có thể thay đổi đáp ứng.
- **Sau khi khóa**, ARM_Q xuống LOW. D12 có cathode ở ARM_Q, anode ở TIME_DIS, xả C96 nhanh qua R154 = 1 kΩ khi diode còn dẫn. Khi điện áp giảm, R153 tiếp tục xả. P0 đứng yên HIGH không tạo cạnh clock mới. Xung vào P0 khi đang mở cũng không làm C96 trở về 0. Không phát lệnh nhả mới khi chưa xác nhận KILL và READY cùng HIGH.
- **Từ trạng thái xả hết**, thời gian tới U22 là R153 × C96 × ln[(VQ − V₀)/(VQ − OC_REF)]. Với VQ = 3,3 V và V₀ = 0, kết quả khoảng 1.152,8 ms. Với R94 = 27 kΩ, C92 = 1 µF, mức thấp giả định 14 mV và VT− ≈ 1,142 V, nhánh lọc cần thêm 27 × ln[(3,3 − 0,014)/(1,142 − 0,014)] ≈ 28,9 ms. Tổng từ Q lên tới KILL lên khoảng **1.181,7 ms**. VT− và VT+ ≈ 1,902 V được nội suy từ các mức điển hình trong [bảng 11 của U20](https://assets.nexperia.com/documents/data-sheet/74LVC2G17.pdf).
- Firmware bắt đầu kiểm tra trước xung trong 180 ms. Sau cạnh lên của P0, ARM_DELAY qua R95/C93 tới VT+ sau khoảng 8,6 ms. Xung P0 kéo dài 46 ms, rồi chờ thêm 50 ms. Vì vậy còn khoảng **1.094 ms** từ lúc lệnh motor sớm nhất được phép đến lúc mạch tự khóa trong trường hợp chương trình treo. Thời gian MCU kiểm tra lệnh, tải và ngừng cơ khí cần đo riêng. Hết hành trình, dừng chủ động hoặc lỗi phần mềm thường đưa các lệnh về LOW sớm hơn. Chốt phần cứng vẫn đếm tới khi tự khóa dù không có dòng motor.

### Ảnh hưởng của điện dung và điện tích còn lại

[Timing.csv](Timing.csv) thay từng giá trị riêng lẻ. [Rearm.csv](Rearm.csv) tính điện áp còn lại sau lần ngắt do hết giờ. Mô hình dùng diode dẫn với sụt áp cố định để kiểm tra độ nhạy, giả sử Q thấp bằng 0 V. Mức 0,45 V chỉ là một giả định. Khi diode dẫn, hằng số thời gian là (R153 song song R154) × C96. Hiệu ứng dòng nhỏ, nhiệt, điện trở đầu ra và dòng rò thực tế cần đo.

| C96 hiệu dụng | Thời gian Q thấp | D12 giả định | V₀ lần sau | Từ Q tới KILL | Còn cho lệnh motor |
|---:|---:|---:|---:|---:|---:|
| 10 µF | Xả hết | — | 0 V | 1.182 ms | 1.094 ms |
| 10 µF | 200 ms | 0,45 V | 0,410 V | 983 ms | 895 ms |
| 10 µF | 1.000 ms | 0,45 V | 0,241 V | 1.068 ms | 981 ms |
| 5 µF | 200 ms | 0,45 V | 0,359 V | 519 ms | 431 ms |
| 3 µF | 200 ms | 0,45 V | 0,301 V | 332 ms | 244 ms |

Các mức 5 và 3 µF là kịch bản thử độ nhạy. Chưa đo mức suy giảm thực của C0805X106K010T. Xác nhận điện dung hiệu dụng dưới thiên áp, lão hóa, nhiệt độ và dung sai R153. Đặc biệt, nếu C96 còn 3 µF và nhả lại sớm thì phần cứng có thể dừng trước mốc phần mềm 250 ms. Dòng nạp còn khoảng 10,2 µA ở gần OC_REF. Nếu có dòng rò ra khỏi nút lớn hơn mức này, TIME_RC có thể không đạt ngưỡng. Hàng inf biểu diễn tình huống giả định rò 11 µA xuống mass. Mạch không dự phòng riêng nguồn logic, OC_REF, U20, U18 hoặc cơ cấu kéo thấp. Cần xác minh cả giới hạn trên và dưới của thời gian trên mẫu.

## Điều khiển và phản hồi

| Đường | Chức năng |
|---|---|
| U21.P0 → R95 → U20.1 → U18.1 | ARM_CMD. Chỉ cạnh lên hợp lệ mới mở chốt. |
| U18.3 → R97 → U21.P1 | KILL = 1 khi cả hai cầu H bị khóa. |
| U20.4 → R98 → U21.P2 | READY = 1 khi chân xóa đã nhả. Trạng thái này không chứng minh cơ cấu hết kẹt. |
| U21.P3 → P2.21 | RST_LCD cho panel, R152 kéo lên. Khi reset LCD giữ P0 ở LOW. |
| U18.5 → R153 → U22.4 | Bắt đầu đếm theo trạng thái thật của chốt. |

[TCA9536DGKR](https://www.ti.com/lit/ds/symlink/tca9536.pdf#page=19) ở địa chỉ 0x41. P0 trở về ngõ vào khi mất cấu hình. R96 kéo xuống. Firmware nạp giá trị 0xFE rồi mới đặt cấu hình 0xF6 để P0 và P3 thành ngõ ra. Đọc lại các mức kể cả P3. Trạng thái KILL thấp còn sót sau reset ESP không được dùng để chạy.

- **bench412** chỉ thử logic. Gửi CHECK, xác minh ARM=0, KILL=1, READY=1, valid=1 rồi gửi ACK để thử nhả khi đã tháo motor. Không gửi lại ACK cho đến khi mạch tự khóa. Đổi trạng thái LCD không được tạo cạnh mở khóa.
- **main412** khởi động với các lệnh motor LOW. Cần xác nhận chiều bằng SETUP rồi dùng ACK LS1, ACK LS2 hoặc ACK FEED. Chương trình kiểm tra cả bốn chân ra, ADC nghỉ, công tắc, bus và chốt. Một lệnh hợp lệ được thử một lần. Cấp nguồn lại không tự chạy. Chế độ lịch phải bật riêng và có ID, trạng thái IR, đồng hồ cùng hành trình xác nhận trước đó.
- Xung nhả tới trong khi U18.6 đang LOW bị bỏ qua. Quá dòng hoặc hết thời gian đều làm KILL lên HIGH. Nếu P0 bị giữ HIGH do ESP treo, mạch không tự nhận cạnh mới. Khi có lỗi, ngắt nguồn chuyển động và kiểm tra nguyên nhân trước khi thử lại.

## Kiểm chứng và đo mẫu

Chạy **python -B model.py** bằng Python 3 để tạo lại bốn CSV. Mô hình DC dùng bước 25 µs, nguồn lý tưởng, lọc đầu vào và hồi tiếp U7 với C28/C33 = 68 nF, C92 ban đầu đã xả. [Tests.csv](Tests.csv) có 15 ca mỗi kênh. Xung ARM đầu ở 250 ms, lệnh sớm nhất ở 346 ms, tải tăng tại 396 ms. Các ca giữ HIGH cố ý áp đặt lỗi độc lập với firmware. Cột trip_delay_ms tính từ bước quá dòng, hai cột Q_to_KILL tính từ cạnh Q. Trong ca timeout_then_new_ack, xung mới ở 1.680 ms sau khi cấp nguồn cho cửa sổ thứ hai còn khoảng 989 ms. Một xung 100 mA dài 10 ms chưa kích chốt trong mô hình. Xung lặp trên cùng kênh hoặc xen kẽ hai kênh có thể tích lũy trên C92.

1. Thử nguồn lên nhanh, chậm, khởi động nóng, tắt bật nhanh và reset riêng MCU khi motor và anten đã tháo. Kiểm tra KILL lên trước READY, P0 không có cạnh ngoài dự kiến và reset màn hình không mở U18.
2. Ở chế độ bench412, ghi P0, ARM_Q, TIME_RC, OC_N, TRIP_N và HW_KILL. Dùng đầu đo có trở kháng cao, tính tải của đầu đo trên nút TIME_RC. Đo lượt đầu khi đã xả hết rồi thử nhả lại sau khi KILL và READY đã ổn định, lần lượt với thời gian nghỉ ngắn nhất được phép, 1 s và 10 s. Ghi V₀, VQ, OC_REF, thời gian tới U22, tới KILL và tới READY.
3. Đo ngưỡng từng kênh bằng nguồn hạn dòng, tải giả, đồ gá có ngắt khẩn và giới hạn thời gian ngoài. Kiểm tra dòng theo điện áp trên từng shunt và độ trễ từ U17 đến HW_KILL. Đừng dùng kẹt cơ khí để tạo tải. Kiểm tra cả hai cầu H bị khóa, cả khi P0 giữ HIGH lẫn LOW.
4. Xác minh phần cứng tự cắt khi lệnh vẫn còn nhưng dòng dưới ngưỡng trên đồ gá riêng. Firmware thường dừng sau tối đa 250 ms nên có thể che mốc ngắt phần cứng. Đo ở điện áp, nhiệt độ và tải dự kiến. Kiểm tra KILL không tự nhả sau lỗi. Ghi lực, hành trình dừng và dòng đề trên mẫu an toàn trước khi thử tự động. [Kết quả kiểm thử phần mềm](../Checks/Motor_tests.txt) không thay thế các phép đo này.
