# CodeLab — Ôn thi lập trình C++ cơ bản

Website luyện đề tiếng Việt, 30 đề cuối kỳ (90 bài khác nhau, mỗi bài có 20 test; tổng cộng 1800 test).
Mỗi đề có 3 câu: Câu 1 – nhập xuất, tính toán, if-else, vòng lặp cơ bản (4 điểm); Câu 2 – mảng và hàm (4 điểm); Câu 3 – bắt buộc dùng mảng struct (2 điểm).
Đề theo tình huống thực tế, sử dụng kiến thức C++ cơ bản: nhập xuất, phép toán, if-else, vòng lặp, hàm, mảng, chuỗi, struct. Câu khó kết hợp các kiến thức này; không yêu cầu giải thuật hoặc cấu trúc dữ liệu ngoài phạm vi.

## Đưa lên mạng

Repo này là website tĩnh, không cần build. Trong GitHub, mở **Settings → Pages → Build and deployment**;
chọn **Deploy from a branch**, branch **main**, folder **/(root)**, rồi Save.
Khi GitHub Pages triển khai thành công, mở:
https://tranthanhphong0896407715-tech.github.io/onthiltcb-cpp/

## Chấm bài

Trình duyệt gửi code và input tới Wandbox (https://wandbox.org/) để biên dịch, chạy C++17.
Chế độ Nộp nhanh thử gom nhiều test vào một lần biên dịch trên GNU/Linux. Bộ chạy sử dụng một tiến trình con cho mỗi test để giữ riêng input/output và trạng thái chương trình. Nếu sandbox không hỗ trợ hoặc kết quả nhóm không đầy đủ, các test thiếu được chạy lại bằng chương trình gốc. Chọn Chấm riêng từng test để đối chiếu (tối đa 4 yêu cầu đồng thời). Điểm câu = điểm tối đa × số test đúng / tổng số test.
So sánh từng token, bỏ qua khác biệt khoảng trắng; phân biệt chữ hoa/thường.
Câu 3 kiểm tra sơ bộ có định nghĩa struct trước khi nộp; trình chấm đầu ra không thể xác minh hoàn toàn cách sử dụng struct. Chạy thử không bắt buộc khai báo struct.
AC: đúng; WA: sai output; CE: lỗi biên dịch; RE: lỗi thực thi; TLE: quá thời gian nếu dịch vụ báo timeout.
Nếu dịch vụ không truy cập được, chương trình thông báo lỗi, không tạo điểm giả hoặc ghi đè kết quả cũ.
Việc sử dụng Wandbox phụ thuộc mạng, giới hạn và khả năng phục vụ của dịch vụ; không có tài khoản API riêng.
Không gửi dữ liệu riêng tư hoặc khóa bí mật vào code/input. Ngân hàng test công khai nên chỉ dùng luyện tập.
Code, điểm, đồng hồ và đề tự tạo được lưu riêng trong localStorage của trình duyệt; không đồng bộ giữa thiết bị.

## Chạy local (tùy chọn)

Cài Python 3 và GCC/g++ (C++17) có trong PATH; tải ZIP của repo và giải nén.
Mở terminal trong thư mục repo rồi chạy `python judge.py`.
Sau đó mở http://127.0.0.1:8765/?judge=local.
Máy chấm local chỉ lắng nghe loopback, chạy code bạn nộp trên chính máy của bạn bằng quyền người dùng; **chỉ chạy code tin cậy của bản thân**, không dùng làm dịch vụ cho người lạ. Không phải sandbox bảo mật. Không đưa máy chủ local ra Internet.
Giới hạn mỗi test 2 giây, biên dịch 15 giây. Dừng server bằng Ctrl+C.

## Mở rộng ngân hàng

`data/bank.json` chứa toàn bộ câu hỏi và đề thi (`version: 2`).
- Mỗi object trong `questions` có `id` duy nhất, `level` (easy, medium, hard), `title`, `tags` (mảng chuỗi), `desc`, `input`, `output`, `hint`, `tests` (2–20 object `{input,output,label}`).
- Mỗi object trong `exams` có `id` duy nhất, `title`, `subtitle`, `questions` là đúng 3 ID câu theo thứ tự easy, medium, hard. Câu medium cần tag `Mảng`; câu hard cần tag `Mảng` và `Struct`.
- Thêm câu và đề vào JSON rồi commit lên main để mọi người nhận bản mới. Tránh sửa ID đã dùng, vì tiến độ gắn với ID câu và đề.
- Trong giao diện **Quản lý đề**, có thể xuất/nhập JSON và tạo đề tổ hợp từ các câu hiện có. Những đề thêm theo cách này chỉ lưu trên trình duyệt hiện tại.
- Kết quả hiển thị là điểm lần nộp được chấm gần nhất, không phải điểm cao nhất.
- Đồng hồ mặc định 90 phút, có thể đổi trước khi mở đề; hết giờ vẫn có thể tiếp tục vì đây là công cụ luyện tập.

Bản 5: Đổi hẳn sang cấu trúc cuối kỳ 3 câu (4–4–2), 15 đề, 45 bài, 900 test. 36 câu mới và 9 câu giữ dữ liệu kiểm thử cũ, chọn lọc lại. Dữ liệu luyện tập bản 4 câu không bị xóa: lưu ở khóa localStorage cũ, có thể tải bản sao trong Quản lý đề; bài giữ nguyên dữ liệu test được chuyển bản nháp và kết quả hợp lệ nếu có, tính lại điểm theo thang mới. Đồng hồ và đề tổ hợp bắt đầu mới. Nộp nhanh giữ nguyên, phụ thuộc Wandbox.


## Trình soạn thảo C++ (bản 6)

Trình soạn thảo tích hợp chạy tại chỗ, không cần CDN. Có tô màu cú pháp C++, số dòng, vị trí con trỏ, tự thụt dòng khi Enter, tự đóng ngoặc, Tab/Shift+Tab để thụt/lùi dòng, xóa cặp ngoặc, gợi ý từ khóa/hàm thường dùng và tên trong code. Ctrl+Space mở gợi ý thủ công; dùng phím mũi tên, Tab hoặc Enter để chọn, Esc để đóng. Có thể tắt gợi ý tự động, đổi cỡ chữ, kéo mép dưới để đổi chiều cao. Gợi ý là gợi ý từ vựng và mẫu code cơ bản, không phải IntelliSense ngữ nghĩa đầy đủ. Bản nháp, đề và chức năng chấm giữ nguyên.
