# Demo Compass trong 3 phút

**Tình huống**
Một học sinh muốn tìm hiểu Khoa học máy tính ở TP.HCM. Gia đình có thể dành 80 triệu đồng cho năm đầu. Nếu ở ghép 10 tháng, hai lựa chọn đang cân nhắc có vừa ngân sách không?

## Trước khi bắt đầu

Mở `dist/index.html` sau khi chạy `pnpm build`. Nếu đã chọn chương trình từ lần thử trước, vào **So sánh** và bỏ các lựa chọn cũ. Mở mạng khi muốn trình chiếu nguồn. Phần tra cứu, trắc nghiệm và dự toán vẫn chạy khi mất mạng.

| Thời gian | Thao tác và điểm cần nói |
| --- | --- |
| 0–45 giây | Vào **Trắc nghiệm** rồi **Bắt đầu**. Đếm vị trí từ trên xuống, chọn lần lượt **1, 3, 2, 1, 3, 2, 2, 3, 1, 2, 1, 3**. Ở màn hình xem lại, có thể sửa từng câu. Chọn **Xem kết quả**. Nhóm Công nghệ thông tin được 36 điểm, hai nhóm kia cùng được 6 điểm. Đây là ví dụ để thử thuật toán. |
| 45–90 giây | Chọn **Xem ngành và trường** ở nhóm đầu. Tìm **KHMT** và lọc **TP.HCM**. Mở chi tiết TDTU, xem môn học, việc làm, nguồn và thêm vào so sánh. Về danh sách, đánh dấu OU. Chọn **So sánh (2)**. Phân biệt học phí trung bình theo nhóm ngành tại TDTU với khoảng chung của OU. |
| 90–150 giây | Ở cột TDTU, chọn **Tính chi phí**. Giữ mẫu ở ghép 10 tháng, nhập **80.000.000** ở ô ngân sách. Giảm tiền ở từ 1,5 xuống 1,1 triệu đồng/tháng. Số tiền cần chuẩn bị giảm 4 triệu đồng. |
| 150–180 giây | Mở **Cẩm nang**, chọn chủ đề chi phí dễ bỏ sót. Nhắc người xem đối chiếu khoản tạm thu với thông báo chính thức để tránh cộng hai lần. |

## Đối chiếu số liệu khi trình bày

Nguồn [TDTU](https://admission.tdtu.edu.vn/hoc-tai-tdtu/hoc-phi-hoc-bong-2026) và [OU](https://tuyensinh.ou.edu.vn/thong-tin-tuyen-sinh-dai-hoc-chinh-quy-nam-2026-1780755868) áp dụng cho kỳ tuyển sinh năm 2026. Các con số sinh hoạt sau đây là giả định, đơn vị triệu đồng.

| Phương án | Sinh hoạt mỗi tháng | Năm đầu | So với 80 triệu | Bốn năm |
| --- | ---: | ---: | ---: | ---: |
| TDTU, ở ghép | 4,5 | 83,59 | Thiếu 3,59 | 328,36 |
| TDTU, giảm tiền nhà | 4,1 | 79,59 | Dư 0,41 | 312,36 |
| OU, ở ghép | 4,5 | 73,50–79,00 | Dư 1,00–6,50 | 288,00–310,00 |

Mỗi năm tính 10 tháng sinh hoạt. Khoản đầu khóa 2 triệu chỉ cộng một lần trong toàn khóa. Dự toán bốn năm giữ nguyên chi phí, chưa tự trừ học bổng. Nếu nhập 75 triệu cho OU, cần xác minh học phí vì ngân sách nằm giữa hai cận.

Compass dùng React và Tailwind CSS để hiển thị cùng một trang web ở nhiều kích thước màn hình. [Bản máy tính](https://www.figma.com/design/PgXOM4R1qnOsop26V1ucEz/UniPath?node-id=1-256) và [bản điện thoại](https://www.figma.com/design/PgXOM4R1qnOsop26V1ucEz/UniPath?node-id=1-585) dùng chung luồng. Thu hẹp trình duyệt để cho thấy menu và bộ lọc thay đổi ngay trên cùng trang.
