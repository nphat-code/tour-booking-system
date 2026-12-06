# Kịch Bản Thuyết Trình (12 Phút) & Bộ Q&A Vấn Đáp — VietWander

> **Chuẩn bị trước khi vào phòng báo cáo (30 giây):**
> 1. Chạy `.\start-all.ps1 -Seed` để khởi động đủ 5 service + reset dữ liệu đẹp.
> 2. Mở sẵn 2 tab trình duyệt:
>    - Tab 1: `docs/presentation-slides.html` (bấm toàn màn hình)
>    - Tab 2: `http://localhost:5173` (đã đăng xuất sẵn để bắt đầu demo vai trò **Guest**)

---

## 1. Phân bổ thời gian trình bày (Tổng 12 phút — dư 3 phút cho Q&A)

| Thời gian | Nội dung | Thao tác |
| :--- | :--- | :--- |
| **00:00 – 01:30** | **Slide 1 & 2**: Giới thiệu đề tài VietWander (Web App 3 Microservices, 3 vai trò, 14 màn hình) | Chiếu Slide 1 → 2 |
| **01:30 – 03:00** | **Slide 3**: Trình bày kiến trúc dự án (1 hình tổng thể: Gateway + 3 Services + 3 DB + `RestTemplate`) | Chiếu Slide 3 |
| **03:00 – 09:00** | **Demo live sản phẩm theo từng nhóm người dùng** *(trọng tâm!)* | Chuyển sang Tab `localhost:5173` |
| **09:00 – 10:30** | **Slide 4 & 5**: Khoe công nghệ sử dụng & giải thích luồng xử lý chức năng Đặt tour | Chiếu Slide 4 → 5 |
| **10:30 – 12:00** | **Slide 6**: Kết quả đạt được, hướng phát triển & mở phần hỏi đáp | Chiếu Slide 6 |

---

## 2. Kịch bản Demo Live (6 phút — 3 nhóm người dùng)

### A. Nhóm GUEST (1,5 phút — chưa đăng nhập)
1. **Trang chủ (`/`)**: Giới thiệu giao diện, danh sách 8 điểm đến & tour nổi bật.
2. **Tìm kiếm & Lọc (`/tours`)**: Gõ từ khóa `"Phú Quốc"` hoặc lọc theo điểm đến + khoảng giá + sắp xếp giá tăng dần.
3. **Chi tiết Tour (`/tours/1`)**: Xem gallery ảnh, lịch trình chi tiết 3 ngày, **số chỗ còn trống thực tế**, và danh sách đánh giá. Thử bấm *"Đăng nhập để đặt tour"* → tự chuyển sang `/login`.

### B. Nhóm MEMBER (2 phút — `minh.nguyen@vietwander.vn` / `123456`)
1. **Đăng nhập (`/login`)**: Đăng nhập tài khoản Member → hệ thống lưu JWT, tự quay lại trang đặt tour.
2. **Đặt tour (`/booking/1`)**: Chọn 2 người lớn + 1 trẻ em (giá tự cộng), chọn *Chuyển khoản ngân hàng*, bấm **Xác nhận đặt tour** → ra ngay **Phiếu xác nhận (`BK-20261206-001`)**.
3. **Lịch sử & Hủy đơn (`/my-bookings` → `/my-bookings/{id}`)**: Xem danh sách đơn, mở chi tiết, bấm **Hủy đơn** (hoặc giữ lại để sang Admin duyệt!).
4. **Đánh giá & Hồ sơ (`/tours/1` & `/profile`)**: Gửi 1 đánh giá 5 sao (tên người đánh giá tự lấy từ JWT!) và mở trang Hồ sơ cá nhân.

### C. Nhóm ADMIN (2,5 phút — `admin@tourapp.com` / `admin123`)
1. **Dashboard (`/admin`)**: Khoe 4 thẻ KPI (doanh thu >152 triệu), **biểu đồ cột doanh thu 12 tháng** (Recharts) và Top 5 Tour.
2. **Quản lý Đơn đặt tour (`/admin/bookings`)**: Lọc đơn `Chờ xác nhận`, bấm **Duyệt** & **Đã thu tiền** cho đơn Member vừa đặt → quay lại Dashboard thấy doanh thu tăng ngay!
3. **Quản lý Tour (`/admin/tours`)**: Bấm **Thêm tour mới** (khoe tính năng **Upload ảnh từ máy** + thêm lịch trình nhiều ngày) hoặc chỉnh sửa 1 tour.
4. **Quản lý Người dùng (`/admin/users`)**: Xem danh sách tài khoản, thử bấm **Khóa / Mở khóa** 1 tài khoản.

---

## 3. Bộ 6 Câu Hỏi Vấn Đáp Thầy Hay Hỏi Nhất (kèm file code mở ra chứng minh)

### Câu 1: *"Chức năng Đặt tour được xử lý từ đầu đến cuối như thế nào?"*
- **Trả lời ngắn gọn**:
  1. Frontend (`BookingPage.jsx`) gửi `POST /api/bookings` kèm header `Authorization: Bearer <JWT>` tới **API Gateway (`:8080`)**.
  2. Gateway route sang **Booking Service (`:8083`)**. `JwtAuthenticationFilter` verify chữ ký JWT (dùng chung `jwt.secret`), trích `userId` và `role` đặt vào `SecurityContext`.
  3. `BookingService.createBooking()` dùng **`RestTemplate`** gọi nội bộ sang **Tour Service (`:8082/api/tours/{tourId}`)** để lấy giá người lớn/trẻ em, trạng thái `isActive` và `maxParticipants` (không tin giá gửi từ client).
  4. Booking Service truy vấn `booking_db` tính tổng số ghế đã đặt của các đơn chưa `CANCELLED`. Nếu vượt chỗ trống → ném `409 Conflict`.
  5. Nếu đủ chỗ → tính `totalPrice`, sinh mã `BK-YYYYMMDD-NNN`, lưu kèm **snapshot** (`tourTitle`, `tourStartDate`, `tourThumbnailUrl`) vào `booking_db` và trả `201 Created`.
- **File mở ra chứng minh**: `booking-service/.../service/BookingService.java` (hàm `createBooking` & `fetchTourInfo`).

### Câu 2: *"Tại sao mỗi service lại có 1 database riêng? Làm sao hiển thị tên Tour trong lịch sử Booking nếu không JOIN bảng?"*
- **Trả lời**: Đây là nguyên tắc **Database-per-Service** của Microservices giúp mỗi service độc lập hoàn toàn, có thể scale hoặc thay đổi schema riêng. Để tránh phải gọi N+1 request sang `tour-service` mỗi lần tải danh sách booking, em áp dụng **Snapshot Pattern**: khi đặt tour, `booking-service` lưu luôn `tour_title`, `tour_start_date`, `tour_thumbnail_url` tại thời điểm đặt (đồng thời giữ nguyên lịch sử chính xác ngay cả khi sau này Admin đổi tên tour). Tương tự, `reviews` lưu `reviewer_name` lấy trực tiếp từ JWT.

### Câu 3: *"Phân quyền 3 nhóm người dùng và xác thực JWT hoạt động giữa các service như thế nào?"*
- **Trả lời**:
  - Chỉ **User Service (`:8081`)** có trách nhiệm đăng nhập, kiểm tra mật khẩu **BCrypt** và **ký phát JWT** (chứa `userId`, `email`, `role`, `fullName`).
  - **Tour Service (`:8082`)** và **Booking Service (`:8083`)** chạy chế độ **Stateless Verify-Only**: mỗi service có `JwtAuthenticationFilter` + `SecurityConfig` tự verify chữ ký & thời hạn JWT bằng `jwt.secret`, rồi phân quyền theo `ROLE_ADMIN` / `authenticated()` / `permitAll()`.
  - Riêng `booking-service` có thêm kiểm tra **IDOR (`verifyOwnership`)**: Member chỉ xem và hủy được đơn có `booking.userId == currentUserId`.
- **File mở ra chứng minh**: `user-service/.../security/JwtUtil.java` và `booking-service/.../security/SecurityConfig.java`.

### Câu 4: *"API Gateway làm nhiệm vụ gì trong dự án này?"*
- **Trả lời**: Spring Cloud Gateway (`:8080`) đóng vai trò **Single Entry Point**:
  - Frontend chỉ cần biết 1 địa chỉ duy nhất `http://localhost:8080/api`.
  - Gateway định tuyến `/api/users/**` → `:8081`, `/api/tours/**, /api/destinations/**, /uploads/**` → `:8082`, `/api/bookings/**` → `:8083`.
  - Xử lý **Global CORS** tập trung cho `http://localhost:5173` và tự động forward header `Authorization` xuống các service.
- **File mở ra chứng minh**: `api-gateway/src/main/resources/application.yml`.

### Câu 5: *"Chức năng tìm kiếm & lọc nhiều điều kiện ở Tour Service viết bằng gì?"*
- **Trả lời**: Em dùng **Spring Data JPA `JpaSpecificationExecutor` + `Specification<Tour>`** kết hợp `Pageable` & `Sort`. Khi người dùng kết hợp bất kỳ điều kiện nào (`keyword`, `destinationId`, `minPrice`, `maxPrice`, `sortBy`, `page`, `size`), hệ thống ghép động các `Predicate` an toàn (chống SQL Injection) và phân trang ngay ở tầng database.
- **File mở ra chứng minh**: `tour-service/.../service/TourService.java` (hàm `searchTours`).

### Câu 6: *"Hệ thống xử lý lỗi (sai mật khẩu, hết chỗ, dữ liệu rỗng) như thế nào?"*
- **Trả lời**: Cả 3 service đều có `@RestControllerAdvice` (`GlobalExceptionHandler`) bắt `MethodArgumentNotValidException`, `ResponseStatusException` và `RuntimeException`, trả về JSON thống nhất `{ timestamp, status, error, message, fieldErrors }`. Frontend đọc `error.response.data.message` để hiện Toast thông báo tiếng Việt thân thiện cho người dùng.

