# Cat Feeder · PANEL 3.8T · KiCad 10

Bản này chỉnh phần cứng cảm ứng của PANEL 3.8 để dùng với MAIN 4.12U. Chưa có kết quả thử trên mẫu lắp vỏ. Trên silkscreen, Gerber và khung tên sơ đồ có ghi 3.8T.

[KiCad](KiCad/CatFeeder_Interface.kicad_pro) · [Sơ đồ](PANEL_Schematic.pdf) · [PCB](PANEL_PCB.pdf) · [3D](PANEL.step) · [Cận cảnh touch](PANEL_Touch_TOP.png) · [BOM](Assembly/Interface_BOM_lap.csv) · [Gerber](PANEL_3.8T_Gerber.zip)

## Thay đổi

- Thêm [R23 20 Ω 1% 0603](https://www.lcsc.com/product-detail/C22950.html) theo sơ đồ ứng dụng [XW09A V1.3, trang 2 và 5–6](https://offer-product.oss-cn-beijing.aliyuncs.com/product/offer/attachment/2212731524291/file/subPdf_125581_57744_20211022-124202298.pdf#page=2). Từ P1.12 và P1.13, đường 3,3 V tới R23.2. R23.1 nối VDD_TOUCH tới U1.16 và [C4 100 nF X7R](https://www.lcsc.com/product-detail/C14663.html) xuống GND. C4 là điểm đo nguồn sau lọc. LCD và codec vẫn lấy nguồn trước R23.
- Chốt [C5 4,7 nF](https://www.lcsc.com/product-detail/C2929153.html) và [C6 10 pF](https://www.lcsc.com/product-detail/C1634.html) loại C0G ±5% 50 V 0603. C6 ở chân CSEL giữ 10 pF để đối chiếu với bo cũ. Giảm C6 sẽ tăng độ nhạy, có thể làm tăng chạm giả. Chỉ chỉnh theo số đo sau khi lắp mặt nhựa.
- Giữ R3–R8 1 kΩ, K1–K6, chân FFC, đường I²C và cơ khí cũ. MAIN đã có R21 và R22 kéo lên 3,3 V, mỗi con 2,2 kΩ. [U1 XW09A SOP-16](https://www.lcsc.com/product-detail/C441720.html) có mã mua trong BOM.
- Kiểm tra KiCad trên board đã đổ đồng và khi mở lại từ bộ xuất có 0 lỗi DRC, 0 hở mạch, 0 sai khác kết nối với sơ đồ. ERC có 0 lỗi và 0 cảnh báo. Chỉ C4.1 và U1.16 trong số 216 chân gốc đổi net. Tất cả 44 đoạn tín hiệu phím giữ nguyên. Đã so bảng nối 24 chân với MAIN 4.12U, chưa đo cáp thật.

## Lắp mẫu

Mở KiCad/CatFeeder_Interface.kicad_pro. PCB hai lớp, dày danh định 1,6 mm. Tất cả linh kiện nằm trên TOP. File PANEL_3.8T_Gerber.zip chứa dữ liệu đồng, biên dạng, mask, silkscreen và khoan. Không dùng bộ Gerber của 3.8 cũ.

- Assembly/Interface_BOM_lap.csv có 72 vị trí lắp. Một số linh kiện cũ còn trống mã đặt hàng. Xác nhận linh kiện thực tế và góc đặt với xưởng.
- Assembly/Interface_SMT_TOP_mm.csv có 66 vị trí SMT. Tọa độ tuyệt đối KiCad tính bằng mm, Y hướng lên. Stencil dùng Assembly/Interface_F_Paste.gtp, đã bỏ R12. File có 214 lệnh flash và 5 vùng tô.
- Assembly/Interface_THT_TOP_mm.csv liệt kê 6 vị trí lắp lò xo dẫn điện K1–K6 từ TOP. Lỗ Ø1 mm, pad Ø2 mm. Vòng in Ø12 mm chỉ đánh dấu vị trí. Chọn chân lò xo vừa lỗ, mặt trên lò xo tì đều vào nhựa khi đóng vỏ. Chiều cao và lực ép cần đo trên cụm thật. File STEP và ảnh chưa có thân lò xo.
- Không lắp R12. Bảng đầy đủ kể cả vị trí này nằm trong Checks/Interface_BOM.csv.

## Thử cảm ứng

Xem [phiếu kiểm tra cảm ứng](Checks/Kiem_tra_touch_PANEL_3.8T.pdf). Firmware main412 hiện mặc định tắt quét tự động, chu kỳ 80 ms khi bật và máy rảnh. Chưa chỉnh firmware. Kiểm tra khi máy dừng theo hướng dẫn trong PDF. KEY kiểm tra thô từng phím. Dùng TOUCH ON để kiểm tra quét. Không chạm phím trong 400 ms đầu.

So sánh khi mở và đóng vỏ, cấp qua USB và nguồn chính. Thử lúc bật LCD, LED, loa. Khi chạy motor, quan sát nguồn tại C4 và nhiễu SDA/SCL bằng máy đo. Firmware chỉ quét phím lúc rảnh. Ghi lại phím bị bỏ, báo nhầm và tự kích, đồng thời ghi rõ cấu hình nguồn và trạng thái tải. Chỉ kết luận sau khi đo.
