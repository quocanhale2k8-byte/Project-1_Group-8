# UniPath

Web tra cứu ngành học và dự toán chi phí đại học của nhóm 8, Project 1. Bản tuần 3 giúp học sinh đang chọn ngành và sinh viên năm nhất đối chiếu hướng nghề với số tiền gia đình có thể chuẩn bị.

Ví dụ, với 80 triệu đồng cho năm đầu, một bạn muốn học Khoa học máy tính ở TP.HCM có thể tìm hai chương trình, kiểm tra nguồn học phí, rồi thử thay đổi tiền thuê nhà để xem chênh lệch. [Kịch bản trình bày 3 phút](docs/DEMO.md) có sẵn số liệu để đối chiếu.

![Giao diện tra cứu trên máy tính](docs/design/desktop.png)

## Chạy trên máy

Dùng Node.js 24 và pnpm 11. Chạy các lệnh ở thư mục gốc. Không cần tài khoản hay khóa API.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Mở địa chỉ Vite in ra để phát triển giao diện. Để trình chiếu, chạy `pnpm build` rồi mở trực tiếp **dist/index.html** bằng Chrome hoặc Edge. Tệp chứa sẵn phông chữ, giao diện và dữ liệu. Chỉ cần mạng khi mở nguồn ngoài.

Muốn dùng máy chủ, chạy `pnpm start` sau khi build rồi mở [127.0.0.1:3000](http://127.0.0.1:3000). Express phục vụ bản web và API JSON. Bản web chạy hàm tính ngay trên trình duyệt để không phụ thuộc mạng. Sau khi sửa dữ liệu, build lại và khởi động lại máy chủ.

## Tính năng trong bản demo

| Chức năng | Cách dùng |
| --- | --- |
| Tra cứu | Tìm tên không dấu, tên viết tắt, chọn ngành, nhóm, địa phương, trần học phí và năm học. Mở chi tiết để xem môn học, kỹ năng, nghề, lương theo vị trí và nguồn. |
| Trắc nghiệm | Trả lời 12 câu. Xem lại và sửa trước khi chấm. Đọc lý do và thứ hạng của ba nhóm ngành. |
| So sánh | Đánh dấu 2–3 chương trình và đối chiếu từng tiêu chí. Có thể in hoặc chuyển thẳng sang dự toán từng trường. |
| Dự toán | Đổi loại chỗ ở, chi phí, số tháng và ngân sách. Xem chi phí mỗi tháng, năm đầu và kịch bản bốn năm. |
| Cẩm nang | Đọc 5 chủ đề, 10 câu hỏi thường gặp và ví dụ cách đọc tỷ lệ việc làm sau tốt nghiệp. |

Mẫu năm 2026–2027 gồm 49 lựa chọn của 18 ngành tại 11 trường hoặc cơ sở ở Hà Nội, Đà Nẵng và TP.HCM. Danh mục ban đầu lấy từ [nhánh dữ liệu của nhóm](https://github.com/quocanhale2k8-byte/Project-1_Group-8/tree/89dc50ed1c0cf71def826c47f88a5c75fbed161a). Tên tệp trường đã được sửa thành `universities.json`. Chỉ các cặp ngành và cơ sở có trong `programs.json` mới hiển thị trong tra cứu. Tổ hợp môn gốc chưa được xác nhận theo khóa nên không dùng để tư vấn xét tuyển.

Một số trường mới có khung phí chung. Khi lọc theo ngân sách học phí, ứng dụng xét cận trên. Giá phòng trọ và sinh hoạt là giả định có thể sửa. Điểm trắc nghiệm là gợi ý tìm hiểu, mức lương là ví dụ theo vị trí. Cần đối chiếu thông báo của từng trường trước khi ra quyết định.

## Tổ chức mã và phân công

| Người phụ trách theo kế hoạch | Phần việc | Tệp liên quan |
| --- | --- | --- |
| Hưng | Điều phối, logic chấm điểm, dự toán và API | [backend](backend), [Cost.jsx](frontend/src/pages/Cost.jsx) |
| Quốc An | Figma, giao diện tra cứu, so sánh, trắc nghiệm và responsive | [frontend/src](frontend/src), [thiết kế](docs/THIET_KE.md) |
| Nguyễn Tuấn | Dữ liệu, cẩm nang và kiểm thử | [data](data), [nguồn](docs/DU_LIEU.md), [tests](tests) |

React và Tailwind CSS dùng chung một bộ màn hình. Xem [khung máy tính](https://www.figma.com/design/PgXOM4R1qnOsop26V1ucEz/UniPath?node-id=1-256), [khung điện thoại](https://www.figma.com/design/PgXOM4R1qnOsop26V1ucEz/UniPath?node-id=1-585) và [sơ đồ sử dụng](docs/design/luong-su-dung.svg). Phông [Arimo](docs/Arimo-OFL.txt) được đóng gói qua Fontsource.

## Kiểm thử và quy trình nhóm

Chạy `pnpm test` cho kiểm thử dữ liệu, thuật toán và API. Chạy `pnpm build` rồi `pnpm test:ui` để thử toàn luồng trên Chrome. Xem [kết quả, ảnh và cách chạy lại trên Edge](docs/TEST_REPORT.md) cùng [lịch sử thay đổi](docs/CHANGELOG.md).

1. Tạo nhánh từ `dev` với tiền tố `feat/`, `fix/`, `data/` hoặc `docs/`. Ghi commit theo Conventional Commits, chẳng hạn `fix: handle equal quiz scores`.
2. Đồng bộ với `origin/dev`, chạy lại kiểm thử, đẩy nhánh cá nhân và mở PR vào `dev`. Kèm ảnh nếu thay đổi giao diện. Không đẩy trực tiếp vào `main`.
3. Hưng duyệt phần tích hợp, Quốc An kiểm tra chéo giao diện dự toán. Cần ít nhất một lượt phê duyệt trước khi gộp. Chỉ gắn `v0.1-week3-demo` sau khi kiểm tra bản đã tích hợp trên `dev`.
4. Trước 21 giờ thứ Sáu mỗi tuần, mỗi người ghi việc đã làm, khó khăn, hỗ trợ cần thiết và liên kết commit của mình. Theo dõi [Issues](https://github.com/quocanhale2k8-byte/Project-1_Group-8/issues) và [bảng tiến độ riêng tư](https://github.com/users/quocanhale2k8-byte/projects/2/views/1) nếu có quyền.
