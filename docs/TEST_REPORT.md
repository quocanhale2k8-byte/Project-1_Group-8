# Kiểm thử bản demo tuần 3

**Kết quả**
21 ca tự động về dữ liệu, xử lý và API đều đạt. Kịch bản trình duyệt chạy thành công trên 6 cấu hình dưới đây. Tất cả dùng Windows, các kích thước nhỏ là khung nhìn mô phỏng.

| Trình duyệt và cách mở | 1440 × 854 | 768 × 1024 | 390 × 844 |
| --- | --- | --- | --- |
| Chrome, bản HTML cục bộ | Đạt | Đạt | Đạt |
| Edge, máy chủ Express tại 127.0.0.1:3000 | Đạt | Đạt | Đạt |

## Chạy lại

Dùng Node.js 24 và pnpm 11 tại thư mục gốc. Cài sẵn trình duyệt Chrome và Edge để chạy cả hai lượt. Lệnh cuối dùng cửa sổ PowerShell thứ hai trong khi máy chủ chạy.

```powershell
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm test:ui
pnpm start
```

```powershell
$env:BROWSER_CHANNEL = 'msedge'
$env:TEST_URL = 'http://127.0.0.1:3000'
pnpm test:ui
```

Muốn lưu ảnh, đặt biến môi trường `SCREENSHOTS` thành đường dẫn thư mục ngoài repo trước khi chạy kiểm thử trình duyệt.

## Các ca đã chạy

| Phạm vi | Quan sát |
| --- | --- |
| Tải trang | Tiêu đề, biểu tượng, liên kết về trang chủ và chân trang đều hiển thị đúng. Không có lỗi hoặc cảnh báo trong console. |
| Trắc nghiệm | Chặn đáp án trống, hủy thao tác thoát, mở đủ 12 câu, sửa câu 1 và xem kết quả 36/36 của nhóm đầu. Dữ liệu thử đồng hạng đạt 16–16–16. |
| Tra cứu | “khoa hoc may tinh” ở TP.HCM có 3 kết quả. Với trần 32 triệu chỉ còn OU. Thử 0 đồng cho danh sách rỗng rồi xóa điều kiện để khôi phục 49 mục. |
| So sánh | TDTU và OU giữ đúng số tiền và khoảng chi phí. Thêm chương trình thứ ba được, thứ tư bị chặn. Tải lại trang vẫn giữ ba lựa chọn. Danh sách từ bản cũ được khôi phục một lần. Mục đã bỏ không xuất hiện lại sau khi tải trang. |
| Dự toán | Mẫu TDTU cho 83.590.000 đồng năm đầu và 328.360.000 đồng trong bốn năm. Tiền ở còn 1.100.000 đồng cho kết quả 79.590.000 đồng năm đầu. Ô trống, chữ, số âm, thập phân đều ẩn kết quả cũ. |
| Cẩm nang | Mở được trả lời về hồ sơ và đối chiếu nguồn. Kiểm tra định dạng HTTPS của liên kết bằng mã, không dùng kiểm thử này để xác nhận nội dung hay tình trạng từng website. |
| API | Năm ca kiểm tra lọc, trọng số không xuất hiện trong GET câu hỏi, chấm điểm, dự toán và phản hồi 400 khi dữ liệu đầu vào sai. |
| Giao diện | Không cuộn ngang toàn trang ở 11 trạng thái đã chụp. Bảng ba chương trình có vùng cuộn riêng trên điện thoại. |

## Lỗi phát hiện và bản sửa

- [#5 – Tên ngành viết tắt](https://github.com/quocanhale2k8-byte/Project-1_Group-8/issues/5) đã có ánh xạ các tên thông dụng. Kiểm thử đối chiếu CNTT, KHMT, ATTT và TMĐT với từng mã ngành.
- [#6 – Mất dấu tên trường khi cuộn](https://github.com/quocanhale2k8-byte/Project-1_Group-8/issues/6) đã có nhãn ở từng ô trên màn hình nhỏ. Giữ giả định chi phí khi in. Hai mục chờ nhóm duyệt.
- Trường hợp chọn cùng một vị trí đáp án luôn cho ba nhóm bằng điểm. Giao diện hiển thị đồng hạng và không chọn một nhóm thắng tùy ý.

## Cần kiểm tra thêm trước khi phát hành

Safari, Firefox, thiết bị cảm ứng thật, đọc bằng trình đọc màn hình và in ra giấy chưa được kiểm tra. Các trang học phí và lương có thể cập nhật sau khi thu thập. Cần kiểm tra lại nguồn theo đúng khóa và ghi nhận phản hồi của mentor.

## Hình đối chiếu

[Trang chủ 1440](design/desktop.png) · [Tra cứu 768](design/tablet.png) · [Trắc nghiệm 390](design/mobile.png) · [So sánh 390](design/compare.png) · [Dự toán 1440](design/cost.png)
