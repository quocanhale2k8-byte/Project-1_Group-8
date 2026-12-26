# Compass — Thiết kế màn hình và luồng sử dụng

**Project 1, Đề tài 8, Tuần 2**
**Thiết kế giao diện** — Quốc An
**Phạm vi đối chiếu** — Bản demo tuần 3

Người học cần trả lời ba câu hỏi. Mình muốn tìm hiểu nhóm ngành nào? Cùng một ngành, các trường khác nhau ở điểm nào? Gia đình cần chuẩn bị bao nhiêu tiền cho năm đầu? Người đã biết tên trường có thể tra cứu hoặc tính chi phí ngay, bỏ qua trắc nghiệm.

## 1. Bản thiết kế và luồng chính

[Mở thiết kế gốc của Quốc An trong Figma](https://www.figma.com/design/PgXOM4R1qnOsop26V1ucEz/UniPath?node-id=1-584) hoặc [xem sơ đồ ở kích thước gốc](design/luong-su-dung.svg).

![Ba điểm bắt đầu gồm trắc nghiệm, tra cứu và tính chi phí. Người học có thể so sánh hai đến ba chương trình, sửa lựa chọn hoặc thay đổi dự toán.](design/luong-su-dung.svg)

| Màn hình trên máy tính | Địa chỉ trong ứng dụng | Tác vụ kết thúc |
| --- | --- | --- |
| [Trang chủ](https://www.figma.com/design/PgXOM4R1qnOsop26V1ucEz/UniPath?node-id=1-256) | `#home` | Tìm theo từ khóa hoặc đi thẳng đến một chức năng. |
| [Tra cứu](https://www.figma.com/design/PgXOM4R1qnOsop26V1ucEz/UniPath?node-id=1-302) | `#search` | Lọc danh sách, xem một chương trình hoặc chọn để so sánh. |
| [Chi tiết](https://www.figma.com/design/PgXOM4R1qnOsop26V1ucEz/UniPath?node-id=1-373) | `#detail/{id}` | Xem ngành học, nguồn học phí, thêm vào so sánh hoặc lập dự toán. |
| [So sánh](https://www.figma.com/design/PgXOM4R1qnOsop26V1ucEz/UniPath?node-id=1-406) | `#compare` | Đọc ngang theo tiêu chí, bỏ bớt lựa chọn, in bảng hoặc tính chi phí. |
| [Câu hỏi](https://www.figma.com/design/PgXOM4R1qnOsop26V1ucEz/UniPath?node-id=1-491) | `#quiz`, bước `question` | Chọn một phương án, quay lại hoặc xác nhận thoát. |
| [Xem lại](https://www.figma.com/design/PgXOM4R1qnOsop26V1ucEz/UniPath?node-id=1-522) | `#quiz`, bước `review` | Sửa từng câu hoặc chấm điểm. |
| [Kết quả](https://www.figma.com/design/PgXOM4R1qnOsop26V1ucEz/UniPath?node-id=1-551) | `#quiz`, bước `result` | Tra cứu theo nhóm, thử tính chi phí hoặc làm lại. |
| Tính chi phí | `#cost` hoặc `#cost/{id}` | Chỉnh chi tiêu, kiểm tra ngân sách và in dự toán. |
| Cẩm nang | `#guide` | Mở hướng dẫn, câu hỏi thường gặp và nguồn khảo sát. |

`{id}` là mã **chương trình tại một trường**, ví dụ `ou-khmt`. Một ngành có thể có nhiều chương trình. Tên ngành chỉ dùng để hiển thị và tìm kiếm.

### Bố cục theo kích thước màn hình

Thiết kế dùng phông **Arimo**, chữ đen trên nền trắng. Tiêu đề, đường phân cách, nhãn và độ đậm của nút giúp phân biệt nội dung. Thanh điều hướng có năm mục **Tra cứu, Trắc nghiệm, So sánh, Tính chi phí, Cẩm nang**. Khi đang xem danh sách hoặc chi tiết, mục Tra cứu vẫn được đánh dấu.

| Khung thiết kế | Lề mỗi bên | Vùng nội dung | Bố cục cần kiểm tra |
| --- | ---: | ---: | --- |
| Máy tính 1.440 px | 96 px | 1.248 px | Bộ lọc bên trái, kết quả bên phải. Trang chi tiết đặt học phí cạnh thông tin nghề. |
| Máy tính bảng 768 px | 40 px | 688 px | Thu bộ lọc vào nút có số tiêu chí đang áp dụng. Mở ra để sửa, đóng lại để xem danh sách. |
| Điện thoại 390 px | 20 px | 350 px | Menu thu gọn, biểu mẫu đọc từ trên xuống. Vuốt ngang trong bảng khi 2–3 lựa chọn vượt chiều rộng. |

Các kích thước trên là mốc đối chiếu Figma. Ở màn hình hẹp, chỉ vùng bảng so sánh được cuộn ngang. Các nút, thông báo lỗi và trường nhập phải đọc được khi giữ nguyên chiều rộng trang.

## 2. Tra cứu và chọn chương trình

### Trang chủ và danh sách

Trang chủ có ô tên ngành hoặc trường, chọn khu vực, nút tìm kiếm và lối tắt đến ba nhóm ngành. Nếu bỏ trống cả hai ô, người học xem toàn bộ chương trình có dữ liệu học phí. Lối tắt theo nhóm đặt lại các điều kiện trước khi áp dụng nhóm mới.

| Trường | Kiểu và giá trị ban đầu | Cách xử lý |
| --- | --- | --- |
| `q` | Chuỗi rỗng | Bỏ phân biệt chữ hoa, thường và dấu tiếng Việt. Mỗi từ phải xuất hiện trong thông tin tìm kiếm của chương trình. Ưu tiên tên ngành khớp trọn cụm. Hỗ trợ tên viết tắt của trường và ngành như KHMT, CNTT, TMĐT. |
| `group`, `major` | Hai danh sách chọn, mặc định tất cả | Chọn nhóm giới hạn danh sách ngành. Đổi nhóm xóa ngành đang chọn để tránh giữ điều kiện cũ. |
| `city`, `year` | Danh sách chọn từ các chương trình | Lọc theo đúng khu vực và năm học. Giá trị rỗng bỏ qua điều kiện đó. |
| `cap` | Số tiền đồng/năm, có thể trống | Chỉ giữ chương trình có `high ≤ cap`. Đây là trần **học phí** trước sinh hoạt phí. |
| `sort` | `asc`, `desc`, `name` | Mặc định tăng dần theo học phí cao nhất. Có thể đảo chiều hoặc sắp tên ngành theo tiếng Việt. |

**Trạng thái hiển thị**

- Đang sửa bộ lọc — giữ riêng bản nháp `draft`. Tìm kiếm hoặc Áp dụng mới cập nhật `filters`. Riêng sắp xếp thay đổi ngay.
- Có kết quả — mỗi thẻ hiện trường, khu vực, ngành, học phí, năm học và phạm vi mức phí. Mỗi lần **Xem thêm** mở thêm tối đa 6 thẻ.
- Trống — gợi ý rút ngắn từ khóa hoặc bỏ trần học phí. **Xóa bộ lọc** khôi phục trạng thái ban đầu.
- Sai mức tiền — mở bộ lọc, báo lỗi cạnh trường nhập và giữ kết quả hợp lệ trước đó.
- Đã chọn — đánh dấu thẻ và hiện danh sách so sánh. Đổi bộ lọc vẫn giữ các chương trình đã chọn.

### Chi tiết ngành tại trường

Phần đầu hiển thị `major`, `school` và `city`. Cột thông tin ngành lấy từ `profiles[majorId]`. Cột học phí lấy từ chương trình đang xem, gồm `low`, `high`, `year`, `note`, `source`, `url` và `termUrl` nếu có quy chế học kỳ riêng.

| Khối | Dữ liệu | Cách đọc |
| --- | --- | --- |
| Ngành này học gì | `summary`, `subjects[]`, `source`, `url` | Giới thiệu ngành và 3 môn tiêu biểu. Chương trình minh họa có thể đến từ trường khác. |
| Cần chuẩn bị gì | `skills[]` | Ba kỹ năng nên tìm hiểu. |
| Nghề nghiệp | `jobs[]`, `salary`, `salarySource`, `salaryUrl` | Nêu vị trí, thâm niên và năm tham khảo. Khi thiếu căn cứ, hiện thông báo thiếu dữ liệu lương. |
| Thử sức | `example` | Hoạt động có thể thử trong một buổi. |
| Chi phí | `low`, `high` | Hai cận bằng nhau hiển thị một số. Nếu là khoảng, giữ cả hai cận và chỉ rõ phạm vi học phí. |

Mã không tồn tại dẫn về liên kết mở lại danh sách. Nút **Tính cả chi phí sinh hoạt** chuyển đúng `id` sang trang dự toán. Mở nguồn ngoài ở thẻ mới để giữ chỗ đang xem.

### So sánh

Danh sách `selected` chứa mã chương trình theo thứ tự đã chọn. Có thể chọn cùng một ngành tại hai trường hoặc hai ngành tại một trường.

| Số mục | Trạng thái và thao tác |
| ---: | --- |
| 0 | Hiện lời mời tìm ngành và trường. |
| 1 | Giữ tên lựa chọn, cho bỏ chọn hoặc trở lại tra cứu để chọn thêm. |
| 2–3 | Mỗi chương trình là một cột. Đọc theo hàng học phí, năm học, phạm vi, môn học, kỹ năng, việc làm, lương, nguồn và chi phí năm nhất. Có thể in bảng. |
| Thử thêm mục thứ tư | Giữ nguyên ba mục, thông báo giới hạn và gợi ý bỏ một lựa chọn trước khi thêm. |

**Thêm lựa chọn** và **Thay lựa chọn** dẫn về tra cứu. Lọc rồi đánh dấu chương trình, sau đó theo liên kết **So sánh** để trở lại bảng. Dòng ước tính dùng chung kịch bản 10 tháng ở ghép, chi phí sinh hoạt mẫu theo thành phố và 2 triệu đồng đầu khóa. Mỗi cột có lối sang dự toán riêng.

## 3. Trắc nghiệm định hướng

Các bước dùng chung địa chỉ `#quiz`. Trạng thái gồm `step`, vị trí câu `index` tính từ 0, mảng `answers` và cờ `editing`. Mỗi câu trong [quiz_questions.json](../data/quiz_questions.json) có `id`, `topic`, `text` và 3 phần tử `options`. Mỗi phương án có nhãn `label` và trọng số `weights` theo mã nhóm.

| Bước | Người học thao tác | Trạng thái sau thao tác |
| --- | --- | --- |
| `intro` | Đọc hướng dẫn rồi bấm **Bắt đầu** | Hiện câu 1/12 và thanh tiến độ. |
| `question` | Chọn một phương án và bấm **Tiếp theo** | Ghi chỉ số 0, 1 hoặc 2 vào `answers[index]`. Bỏ trống thì dừng tại câu hiện tại và báo lỗi. Quay lại giữ lựa chọn cũ. |
| Xác nhận thoát | Bấm **Thoát** trong bài | **Làm tiếp** đóng hộp thoại và giữ dữ liệu. **Thoát và xóa** xóa câu trả lời rồi về phần hướng dẫn. |
| `review` | Sau câu 12, chọn **Xem lại** | Hiện 3 câu đầu, mở thêm 9 câu còn lại. **Sửa** đưa về đúng câu với `editing = true`. **Lưu thay đổi** trở lại danh sách đã sửa. |
| `result` | Bấm **Xem kết quả** | Hiện thứ hạng, điểm và ví dụ hoạt động. Có thể tìm ngành trong nhóm, ước tính ở một trường, sửa bài hoặc làm lại. |

**Cách chấm.** Với mỗi lựa chọn, cộng các trọng số 3, 1 và 0 theo đúng mã nhóm. Mỗi nhóm có thể đạt tối đa 36 điểm. Ví dụ, phương án đầu của câu 1 cộng 3 cho Công nghệ thông tin, 1 cho Kỹ thuật và 0 cho Truyền thông và kinh tế. Kết quả trả về `id`, `name`, `score`, `hits[]` và `rank`. Các nhóm bằng điểm cùng hạng. `hits` lưu các phương án được 3 điểm để giải thích gợi ý. Điểm biểu thị lựa chọn trong bài, không dự đoán khả năng trúng tuyển.

**Xem ngành và trường** đặt bộ lọc theo nhóm. Liên kết tính thử dùng chương trình có cận trên học phí thấp nhất trong nhóm làm ví dụ ban đầu. Người học có thể đổi trường.

## 4. Dự toán chi phí

Máy tính nhận mã chương trình từ liên kết. Nếu không tìm được mã, ứng dụng lấy lựa chọn so sánh đầu tiên còn hợp lệ, sau đó mới dùng chương trình đầu danh sách. Bên cạnh phần nhập là tổng năm nhất và bảng phân tích, cập nhật ngay khi nhập số hợp lệ.

| Trường | Giá trị và tác động |
| --- | --- |
| Khu vực, trường, ngành | `city` giới hạn trường. `universityId` giới hạn chương trình. Đổi trường ưu tiên giữ ngành cũ nếu trường có ngành đó. Mỗi lần đổi chương trình, phục hồi học phí gốc. |
| `manual`, `low`, `high` | Ban đầu dùng học phí công bố. Bật tự nhập cho phép sửa một mức cố định, đặt hai cận bằng nhau. Tắt để khôi phục mức công bố. |
| `kind`, `rent` | Mặc định ở ghép. Ký túc xá, phòng riêng, ở ghép hoặc ở cùng gia đình chỉ thay tiền ở. Ở cùng gia đình khởi tạo 0 đồng, vẫn sửa được. |
| `food`, `travel`, `other` | Tiền ăn, đi lại và chi khác cho một người mỗi tháng. Đổi thành phố nạp lại các mức mẫu và tiền ở theo hình thức đã chọn. |
| `months` | Chọn 1–12 tháng sinh hoạt, mặc định 10. |
| `once` | Khoản đầu khóa, mặc định 2.000.000 đồng. Chỉ cộng một lần. |
| `budget` | Trần tổng chi năm nhất, có thể trống. Khi đổi thành phố, giữ số tháng, khoản đầu khóa và ngân sách. |

Mọi ô tiền nhận số nguyên từ 0 đến 1.000.000.000 đồng. Dấu chấm phân tách hàng nghìn. Nếu một ô sai, hiện lỗi ngay tại ô, ẩn kết quả cũ và yêu cầu kiểm tra. **Đặt lại số mẫu** phục hồi mặc định cho chương trình hiện tại.

| Giá trị trả về | Công thức |
| --- | --- |
| `monthly` | Tiền ở + ăn + đi lại + chi khác |
| `living` | `monthly × months` |
| `yearly` | Từng cận học phí + `living + once` |
| `average` | Từng cận năm đầu chia 12 và làm tròn đến đồng |
| `four` | 4 × (học phí năm + `living`) + `once`, giả định đơn giá giữ nguyên |

Khi chưa có ngân sách, chỉ hiển thị các tổng. Khi ngân sách thấp hơn cận dưới, hiển thị số tiền thiếu tối thiểu. Khi ngân sách từ cận dưới đến dưới cận trên, đề nghị xác minh học phí. Từ cận trên trở lên, hiển thị số còn lại tối thiểu. Xem [nguồn chi phí và ví dụ kiểm tra](DU_LIEU.md).

## 5. Cẩm nang và số liệu việc làm

Trang mở sẵn chủ đề đầu. Người học mở hoặc thu gọn từng mục trong [handbook.json](../data/handbook.json). Mỗi mục có tiêu đề `title`, giới thiệu `intro`, các gợi ý `tips[]`, hai cặp câu hỏi và trả lời `faq[].q`, `faq[].a`, tên nguồn `source` và đường dẫn `url`.

Năm chủ đề gồm hồ sơ xét tuyển, khoản dễ bỏ sót, học bổng, cân đối chi tiêu và tự học cùng làm việc nhóm. Tổng cộng có 10 câu hỏi thường gặp. Cuối trang có lối sang tính chi phí và trắc nghiệm.

Phần **Đọc số liệu việc làm sau tốt nghiệp** lấy riêng từ [employment.json](../data/employment.json). Mỗi dòng có `label`, `detail`, `source`, `url`. Tỷ lệ đúng ngành bằng số người trả lời đang làm đúng ngành chia số người phản hồi khảo sát. Phần chi tiết nêu trường, năm tốt nghiệp, quy mô toàn khóa, số người trả lời và số người làm công việc có liên quan.

## 6. Dữ liệu dùng chung và kiểm tra tích hợp

[Danh mục](../backend/catalog.js) nối `programs.majorId` với `majors.id` và hồ sơ tương ứng. `majors.group` trỏ đến `groups.id`. Danh sách tra cứu xuất phát từ [programs.json](../data/programs.json) để mỗi lựa chọn có năm học, mức phí và nguồn đối chiếu. Danh mục trường rộng hơn trong [universities.json](../data/universities.json) có thể còn trường dữ liệu trống.

Ứng dụng có thể chạy ngoại tuyến nhờ dùng trực tiếp dữ liệu và [hàm xử lý dùng chung](../backend/logic.js). [Máy chủ Express](../backend/server.js) cung cấp các điểm truy cập tương ứng để thử tích hợp.

| Yêu cầu | Đầu vào | Kết quả |
| --- | --- | --- |
| `GET /api/programs` | Các tham số tra cứu ở mục 2 | Danh sách đã lọc và ghép hồ sơ ngành. |
| `GET /api/quiz` | Không có | Câu hỏi và nhãn phương án, bỏ trọng số. |
| `POST /api/quiz` | `answers` gồm 12 chỉ số theo thứ tự câu | Ba nhóm xếp hạng theo tổng điểm. |
| `GET /api/costs` | Không có | Số mẫu và nguồn theo khu vực. |
| `POST /api/estimate` | `low, high, rent, food, travel, other, months, once` | Các tổng ở mục 4. Giao diện đối chiếu ngân sách riêng. |
| `GET /api/handbook` | Không có | Năm chủ đề và câu hỏi thường gặp. |

Chỉ danh sách so sánh được lưu qua lần tải lại bằng khóa `compass.1.compare` trong `localStorage`. Nếu chưa có danh sách mới, Compass đọc lại lựa chọn đã lưu ở phiên bản cũ trên cùng địa chỉ. Ứng dụng bỏ mã trùng hoặc đã mất và chỉ giữ tối đa ba mục. Nếu trình duyệt chặn ghi, danh sách vẫn dùng được trong bộ nhớ. Bộ lọc và bài trắc nghiệm ở trong phiên đang mở. Dự toán gắn với màn hình hiện tại, nên in trước khi rời trang nếu muốn giữ lại.

### Các tình huống cần thử khi ghép giao diện

1. Tìm `khoa hoc may tinh` ở TP.HCM. Đặt trần 30 triệu, kiểm tra bản ghi OU có khung 26,5–32 triệu bị loại. Xóa trần để tìm lại.
2. Chọn hai chương trình, đổi bộ lọc, thêm mục thứ ba rồi thử thêm mục thứ tư. Bảng còn đúng ba cột chương trình. Kiểm tra lại sau khi tải lại trang.
3. Thử đi tiếp khi chưa chọn đáp án. Làm đủ 12 câu, sửa câu 1 ở bước xem lại và kiểm tra thứ hạng sau khi chấm.
4. Nhập khoản chi âm rồi sửa về 0. Đổi từ ở ghép sang ký túc xá và kiểm tra các khoản ăn, đi lại, chi khác giữ nguyên. Thử ngân sách đúng bằng đầu trên của dự toán.
5. Mở một câu hỏi trong cẩm nang và nguồn việc làm. Đối chiếu tử số, mẫu số với bảng khảo sát gốc.
