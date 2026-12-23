# CodeLab — Ôn thi lập trình C++ cơ bản

Website luyện đề tiếng Việt, 5 đề ban đầu (20 bài khác nhau, mỗi bài có 20 test).
Mỗi đề gồm 1 câu dễ (1,5 điểm), 1 câu trung bình (2,5 điểm), 2 câu khó (3 điểm/câu).
Đề theo tình huống thực tế, sử dụng kiến thức C++ cơ bản: phép toán, điều kiện, vòng lặp, hàm, mảng, chuỗi, struct.

## Đưa lên mạng

Repo này là website tĩnh, không cần build. Trong GitHub, mở **Settings → Pages → Build and deployment**;
chọn **Deploy from a branch**, branch **main**, folder **/(root)**, rồi Save.
Khi GitHub Pages triển khai thành công, mở:
https://tranthanhphong0896407715-tech.github.io/onthiltcb-cpp/

## Chấm bài

Trình duyệt gửi code và input tới Wandbox (https://wandbox.org/) để biên dịch, chạy C++17.
Test đầu kiểm tra khả năng biên dịch, sau đó tối đa 4 test chạy đồng thời (không làm thay đổi thứ tự kết quả). Mỗi test vẫn được chạy riêng, điểm câu = điểm tối đa × số test đúng / tổng số test.
So sánh từng token, bỏ qua khác biệt khoảng trắng; phân biệt chữ hoa/thường.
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

`data/bank.json` chứa toàn bộ câu hỏi và đề thi.
- Mỗi object trong `questions` có `id` duy nhất, `level` (easy, medium, hard), `title`, `tags` (mảng chuỗi), `desc`, `input`, `output`, `hint`, `tests` (2–20 object `{input,output,label}`).
- Mỗi object trong `exams` có `id` duy nhất, `title`, `subtitle`, `questions` là đúng 4 ID câu theo thứ tự easy, medium, hard, hard.
- Thêm câu và đề vào JSON rồi commit lên main để mọi người nhận bản mới. Tránh sửa ID đã dùng, vì tiến độ gắn với ID câu và đề.
- Trong giao diện **Quản lý đề**, có thể xuất/nhập JSON và tạo đề tổ hợp từ các câu hiện có. Những đề thêm theo cách này chỉ lưu trên trình duyệt hiện tại.
- Kết quả hiển thị là điểm lần nộp được chấm gần nhất, không phải điểm cao nhất.
- Đồng hồ mặc định 90 phút, có thể đổi trước khi mở đề; hết giờ vẫn có thể tiếp tục vì đây là công cụ luyện tập.

Bản cập nhật: 20 test/câu (400 test toàn bộ), gồm ca thường, ca biên và dữ liệu lớn. Code đã lưu vẫn được giữ; điểm từ bộ 6 test trước đây cần nộp lại với bộ test mới.
