# Lời thuyết trình & Demo trực tiếp — VietWander (Chuyên đề J2EE)

- **Sinh viên**: Nguyễn Tấn Phát — MSSV `3124410265`
- **Đề tài**: Website bán tour du lịch **VietWander** (Kiến trúc Microservices)
- **Thời lượng dự kiến**: 11–12 phút (Slide → Lướt web → Giải thích 6 điểm Code & Hạ tầng → Kết luận)
- **Tài khoản demo**:
  - Member: `minh.nguyen@vietwander.vn` / `123456`
  - Admin: `admin@tourapp.com` / `admin123`
  - RabbitMQ UI (`http://localhost:15672`): `guest` / `guest`

---

## 1. Mở đầu & Giới thiệu (Slide 1 → 3 · ~2 phút)

**[Mở Slide 1]**
> "Em chào thầy và các bạn. Em tên là Nguyễn Tấn Phát, MSSV 3124410265. Hôm nay em xin trình bày đồ án môn Chuyên đề J2EE với đề tài **Website bán tour du lịch VietWander**, xây dựng theo kiến trúc **Microservices**."

**[Chuyển Slide 2]**
> "Hệ thống hỗ trợ 3 nhóm người dùng chính:
> - **Guest** xem trang chủ, tìm kiếm/lọc tour, xem chi tiết lịch trình, số chỗ trống thực tế và đăng ký/đăng nhập.
> - **Member** đặt tour, xem lịch sử, hủy đơn, nhận thông báo tự động và viết đánh giá.
> - **Admin** xem Dashboard doanh thu 12 tháng, quản lý Tour (có upload ảnh và lịch trình), quản lý Điểm đến, duyệt đơn đặt và quản lý tài khoản người dùng."

**[Chuyển Slide 3 — Sơ đồ kiến trúc]**
> "Về kiến trúc hệ thống, phía client là ứng dụng **React 19 + Vite** chạy cổng `5173`. Toàn bộ request đều đi qua một cổng duy nhất là **API Gateway (`:8080`)** dùng Spring Cloud Gateway.
> Gateway không gõ cứng IP/Port mà kết nối với **Eureka Server (`:8761`)** để định tuyến động qua tên dịch vụ `lb://` tới 4 microservice nghiệp vụ: **User (`:8081`)**, **Tour (`:8082`)**, **Booking (`:8083`)** và **Notification (`:8084`)**.
> Mỗi service sở hữu **1 database PostgreSQL độc lập** theo mô hình Database-per-Service.
> Về giao tiếp liên service: Booking gọi sang Tour **đồng bộ** bằng **OpenFeign + Resilience4j Circuit Breaker** để lấy giá và kiểm tra chỗ trống; còn Booking gửi thông báo sang Notification **bất đồng bộ** qua **RabbitMQ**. Ngoài ra em tích hợp thêm **Redis** để cache dữ liệu Tour và **Zipkin** để truy vết request xuyên suốt các service."

---

## 2. Lướt nhanh giao diện Web (2 phút)

**[Chuyển sang Tab `http://localhost:5173`]**
> "Em xin demo nhanh giao diện hoạt động thực tế với cả 3 vai trò:"

1. **Guest (30 giây)**:
   > "Ở vai trò **Guest**, đây là trang chủ hiển thị 8 điểm đến và các tour đang mở bán. Sang trang **Khám phá Tour**, em lọc nhanh theo địa điểm, khoảng giá và sắp xếp tăng dần. Bấm vào chi tiết tour sẽ thấy thư viện ảnh, lịch trình từng ngày, đánh giá và số chỗ còn trống thực tế."

2. **Member (50 giây)**:
   > "Bấm **Đăng nhập để đặt tour**, em dùng tài khoản thành viên `minh.nguyen@vietwander.vn`. Ở trang đặt tour, em chọn 2 người lớn, 1 trẻ em, chọn chuyển khoản rồi bấm **Xác nhận đặt tour**. Hệ thống tạo ngay phiếu xác nhận mã `BK-...`. Đồng thời thầy nhìn lên góc phải: **biểu tượng Chuông thông báo** vừa nhảy thêm 1 thông báo mới nhờ `notification-service` nhận sự kiện từ RabbitMQ."

3. **Admin (40 giây)**:
   > "Cuối cùng ở vai trò **Admin** (`admin@tourapp.com`), đây là trang **Dashboard** thống kê doanh thu 12 tháng và top 5 tour. Em vào mục **Đơn đặt tour**, lọc *Chờ xác nhận* và bấm **Duyệt** đơn vừa tạo. Ngoài ra Admin có thể thêm/sửa tour kèm upload ảnh từ máy, quản lý điểm đến và khóa/mở tài khoản người dùng."

---

## 3. Trọng tâm: Giải thích 6 điểm Code & Hạ tầng (6,5 phút)

**[Điểm 1 — Mở `api-gateway/application.yml` + Tab Eureka `:8761`]**
> "Bây giờ em xin trình bày phần xử lý backend. Đầu tiên trên **Eureka Dashboard (`:8761`)**, cả 5 service đều đã đăng ký ở trạng thái `UP`. Trong file `application.yml` của API Gateway, em cấu hình định tuyến động `lb://user-service`, `lb://tour-service`, `lb://booking-service`, `lb://notification-service` và xử lý Global CORS tập trung cho cổng `5173`."

**[Điểm 2 — Mở `JwtUtil.java` + `booking-service/SecurityConfig.java` + hàm `verifyOwnership` trong `BookingService.java`]**
> "Thứ hai là xác thực và phân quyền. Chỉ `user-service` kiểm tra mật khẩu BCrypt và ký JWT, trong token có sẵn `userId`, `role` và `fullName`. Các service còn lại chỉ chạy **verify-only** bằng cùng `jwt.secret`, không cần gọi ngược `user-service`. Trong `BookingService`, hàm `verifyOwnership` kiểm tra `booking.userId` phải trùng với `userId` trong token (trừ Admin) để chặn lỗi IDOR — tránh thành viên này xem hoặc hủy đơn của người khác."

**[Điểm 3 — Mở `TourClient.java` → `TourClientService.java` → `BookingService.createBooking()`]**
> "Thứ ba là quy trình xử lý chức năng **Đặt tour** — phần kết nối nhiều kỹ thuật nhất:
> - Em dùng **OpenFeign** khai báo interface `@FeignClient(name = "tour-service")` thay vì nối chuỗi URL thủ công.
> - Lời gọi Feign được bọc bằng **Resilience4j `@CircuitBreaker`** ở `TourClientService`: nếu `tour-service` tạm tắt, hệ thống không treo mà gọi `tourFallback` trả về JSON lỗi `503`.
> - Trong `createBooking()`, server tự tính `totalPrice` từ giá lấy về từ `tour-service` để chống giả mạo giá từ client; cộng tổng số ghế đã đặt của các đơn chưa hủy, nếu vượt `maxParticipants` thì trả `409 Conflict`.
> - Khi lưu vào `booking_db`, em lưu kèm bản sao tên tour, ngày khởi hành và ảnh đại diện (**Snapshot**) để sau này hiển thị lịch sử mà không cần gọi N+1 request sang `tour-service`."

**[Điểm 4 — Mở `BookingEventPublisher.java` + `BookingEventListener.java` + Tab RabbitMQ `:15672`]**
> "Thứ tư là giao tiếp bất đồng bộ qua **RabbitMQ**. Sau khi lưu đơn hoặc khi Admin duyệt đơn, `BookingEventPublisher` gửi event JSON lên `tourapp.exchange` với routing key `booking.created` hoặc `booking.status.updated`. Phía `notification-service` dùng `@RabbitListener` đọc từ queue `notification.booking.queue` và lưu vào `notification_db`.
> Lý do em dùng OpenFeign cho Tour Service nhưng lại dùng RabbitMQ cho Notification là: đặt tour bắt buộc cần giá và chỗ trống ngay lập tức (đồng bộ), còn tạo thông báo không nên chặn người dùng chờ và nếu `notification-service` tạm dừng thì message vẫn nằm an toàn trong queue."

**[Điểm 5 — Mở `RedisCacheConfig.java` + `TourService.java`]**
> "Thứ năm là **Redis Cache** và **JPA Specification** ở `tour-service`. Em gắn `@Cacheable` cho danh sách điểm đến và chi tiết tour (TTL 10 phút), và `@CacheEvict` để tự xóa cache khi Admin sửa tour hoặc có đánh giá mới. Em cũng viết `CacheErrorHandler` nên nếu Redis tạm tắt thì hệ thống tự fallback đọc PostgreSQL chứ không lỗi. Ở hàm `searchTours`, em dùng `Specification<Tour>` để ghép động các điều kiện lọc từ khóa, điểm đến, khoảng giá kèm phân trang."

**[Điểm 6 — Mở Tab Zipkin `:9411` + `GlobalExceptionHandler.java`]**
> "Cuối cùng là giám sát và xử lý lỗi. Trên **Zipkin (`:9411`)**, khi bấm Run Query vào request `POST /api/bookings` vừa rồi, mình thấy rõ 1 trace đi xuyên từ `api-gateway` → `booking-service` → `tour-service` kèm thời gian xử lý từng bước. Còn ở cả 3 service, em dùng `@RestControllerAdvice` (`GlobalExceptionHandler`) để gom toàn bộ lỗi validation và nghiệp vụ về một định dạng JSON thống nhất trả cho Frontend hiển thị thông báo."

---

## 4. Kết luận (Slide 4 → 6 · ~1,5 phút)

**[Chuyển nhanh Slide 4 → 5 → 6]**
> "Tóm lại, đồ án đã hoàn thiện 6 Spring Boot services, 4 database PostgreSQL độc lập, hạ tầng Docker Compose (Redis, Zipkin, RabbitMQ) và giao diện Frontend React cho 3 nhóm người dùng.
> Về hạn chế: phần thanh toán hiện mới dừng ở bước chọn phương thức và Admin xác nhận thủ công, và Notification mới hiển thị trên web chứ chưa gửi email SMTP. Hướng tới em sẽ tích hợp cổng thanh toán sandbox (VNPay/MoMo), gửi email tự động và đóng gói toàn bộ ứng dụng lên Docker.
> Em xin kết thúc phần trình bày, cảm ơn thầy và các bạn đã lắng nghe. Em sẵn sàng trả lời câu hỏi của thầy ạ."

