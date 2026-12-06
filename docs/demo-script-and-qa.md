# Kịch Bản Thuyết Trình & Demo (12 Phút) — VietWander

> **Chuẩn bị trước giờ lên bảng (1 phút):**
> 1. Mở **Docker Desktop** (đợi *Engine running*).
> 2. Chạy `.\start-all.ps1 -Seed` để bật toàn bộ Docker (`Redis`, `Zipkin`, `RabbitMQ`), 6 Spring Boot services và Frontend + reset dữ liệu sạch đẹp.
> 3. Mở sẵn **5 tab trình duyệt** theo đúng thứ tự:
>    - **Tab 1**: Slide [VietWander_BaoCao_J2EE.pptx](file:///c:/Study/HK1Nam3/J2EE/Project/docs/VietWander_BaoCao_J2EE.pptx) (hoặc `docs/presentation-slides.html`)
>    - **Tab 2**: `http://localhost:5173` *(đã đăng xuất sẵn để bắt đầu từ Guest)*
>    - **Tab 3**: `http://localhost:8761` *(Eureka Dashboard — hiện đủ 5 service `UP`)*
>    - **Tab 4**: `http://localhost:9411` *(Zipkin Distributed Tracing)*
>    - **Tab 5**: `http://localhost:15672` *(RabbitMQ Management — đã đăng nhập `guest`/`guest`, mở sẵn tab `Queues → notification.booking.queue`)*

---

## 1. Phân bổ thời gian (Tổng 12 phút — dư 3 phút cho Q&A)

| Mốc giờ | Nội dung | Tab đang mở |
| :--- | :--- | :--- |
| **00:00 – 01:00** | **Slide 1 & 2**: Giới thiệu đề tài VietWander (6 services, 3 nhóm người dùng, 14 màn hình) | Slide 1 → 2 |
| **01:00 – 02:30** | **Slide 3**: Giải thích 1 hình Sơ đồ Kiến trúc Microservices + chuyển nhanh sang **Eureka (`:8761`)** chứng minh 5/5 service đang `UP` | Slide 3 → Tab Eureka |
| **02:30 – 04:00** | **Demo Nhóm 1 — GUEST** (Trang chủ, Tìm kiếm/Lọc, Chi tiết tour + chỗ trống) | Tab `localhost:5173` |
| **04:00 – 06:30** | **Demo Nhóm 2 — MEMBER** (Đăng nhập, Đặt tour → mở **Chuông thông báo** + **RabbitMQ** + **Zipkin** xem trace!) | Tab Web → RabbitMQ → Zipkin |
| **06:30 – 09:30** | **Demo Nhóm 3 — ADMIN** (Dashboard 12 tháng, Duyệt đơn → Chuông Member nhận thông báo, Quản lý Tour có Upload ảnh, Quản lý User) | Tab `localhost:5173` |
| **09:30 – 11:00** | **Slide 4 & 5**: Tóm tắt công nghệ Spring Cloud & giải thích 5 bước xử lý chức năng Đặt tour | Slide 4 → 5 |
| **11:00 – 12:00** | **Slide 6**: Kết quả đạt được, hạn chế & hướng phát triển → mời Thầy đặt câu hỏi | Slide 6 |

---

## 2. Kịch bản bấm Demo chi tiết từng bước (7 phút)

### Bước A — Mở đầu bằng Eureka (`:8761`) — *30 giây*
- Mở Tab 3 (`http://localhost:8761`), chỉ vào danh sách **Instances currently registered with Eureka**:
  - `API-GATEWAY`, `USER-SERVICE`, `TOUR-SERVICE`, `BOOKING-SERVICE`, `NOTIFICATION-SERVICE` đều đang `UP`.
- *Lời thoại*: *"Thay vì gõ cứng địa chỉ IP/Port, toàn bộ 5 service tự đăng ký vào Eureka Server và API Gateway định tuyến qua tên dịch vụ `lb://`."*

---

### Bước B — Demo vai trò GUEST (chưa đăng nhập) — *1,5 phút*
1. **Trang chủ (`/`)**:
   - Lướt nhanh Hero, 8 điểm đến Việt Nam và danh sách tour đang mở bán.
   - *Ghi chú*: Lần gọi `GET /api/destinations` đã được cache tự động trong **Redis (`destinations::all`)**.
2. **Tìm kiếm & Lọc (`/tours`)**:
   - Chọn điểm đến **Phú Quốc** (hoặc gõ `"Đà Nẵng"`), nhập khoảng giá `3.000.000 – 6.000.000`, đổi sắp xếp **Giá tăng dần** → hệ thống lọc trực tiếp bằng **JPA Specification + phân trang**.
3. **Chi tiết Tour (`/tours/1`)**:
   - Click vào *Tour Đà Nẵng - Bà Nà Hills - Phố Cổ Hội An 3N2Đ*.
   - Chỉ vào **Gallery ảnh**, **Lịch trình 3 ngày**, **Số chỗ còn trống thực tế** (gọi từ Booking Service) và **Danh sách đánh giá**.
   - Bấm nút **Đăng nhập để đặt tour** → tự chuyển sang `/login`.

---

### Bước C — Demo vai trò MEMBER — *2,5 phút*
1. **Đăng nhập (`/login`)**:
   - Đăng nhập bằng `minh.nguyen@vietwander.vn` / `123456` → nhận JWT (có `userId`, `role`, `fullName`), tự quay lại `/booking/1`.
2. **Đặt tour (`/booking/1`)**:
   - Chọn **2 người lớn + 1 trẻ em** (tổng tiền tự cộng), chọn **Chuyển khoản ngân hàng**, bấm **Xác nhận đặt tour**.
   - Hệ thống xuất ngay **Phiếu xác nhận đặt tour (`BK-...`)** với trạng thái *Chờ xác nhận*.
   - **Khoảnh khắc ăn điểm #1 (Chuông thông báo + RabbitMQ)**:
     - Chỉ lên **biểu tượng Chuông trên Navbar** đã nhảy số chưa đọc → bấm mở thấy thông báo *"Đặt tour thành công (BK-...)"*.
     - Chuyển nhanh sang Tab 5 (**RabbitMQ `:15672`**) chỉ vào queue `notification.booking.queue` vừa có message đi qua.
   - **Khoảnh khắc ăn điểm #2 (Zipkin Distributed Tracing)**:
     - Chuyển nhanh sang Tab 4 (**Zipkin `:9411`**), bấm **Run Query** → click vào trace `POST /api/bookings` cho Thầy xem biểu đồ thời gian 1 request đi xuyên qua: `api-gateway` → `booking-service` → `tour-service` (OpenFeign)!
3. **Lịch sử & Đánh giá (`/my-bookings`, `/tours/1`, `/profile`)**:
   - Mở **Đơn của tôi** thấy đầy đủ lịch sử các chuyến đi (tên tour, ảnh, ngày khởi hành được lưu snapshot).
   - Mở `/tours/1` gửi nhanh 1 đánh giá 5 sao (tên *"Nguyễn Nhật Minh"* tự lấy từ JWT).

---

### Bước D — Demo vai trò ADMIN — *2,5 phút*
1. Đăng xuất Member → đăng nhập Admin: `admin@tourapp.com` / `admin123` (tự vào `/admin`).
2. **Dashboard (`/admin`)**:
   - Chỉ vào 4 thẻ số liệu tổng hợp, **Biểu đồ doanh thu 12 tháng (Recharts)** và **Top 5 Tour**.
3. **Quản lý Đơn đặt tour (`/admin/bookings`)**:
   - Bấm tab lọc **Chờ xác nhận** → thấy ngay đơn Member vừa đặt lúc nãy.
   - Bấm **Duyệt** và **Đã thu tiền** → quay lại **Dashboard** thấy doanh thu tăng lên ngay lập tức (và `booking-service` cũng bắn thêm 1 event cập nhật trạng thái qua RabbitMQ cho Member!).
4. **Quản lý Tour (`/admin/tours`)**:
   - Bấm **Thêm tour mới** (hoặc bấm nút sửa 1 tour) → chỉ cho Thầy thấy form hỗ trợ **Upload ảnh từ máy** (`POST /api/tours/upload` + serve `/uploads/**`) và **thêm lịch trình nhiều ngày**.
   - Lưu ý: khi lưu tour, `@CacheEvict` tự động xóa cache Redis cũ để khách thấy dữ liệu mới ngay.
5. **Quản lý Người dùng (`/admin/users`)**:
   - Xem danh sách tài khoản, thử bấm **Khóa / Mở khóa** 1 tài khoản thành viên.

---

## 3. Bộ 8 Câu Hỏi Vấn Đáp Hay Gặp (kèm đúng file code để mở chứng minh)

1. **"Chức năng Đặt tour được xử lý từ đầu đến cuối thế nào?"**
   - *Mở file*: `booking-service/.../service/BookingService.java` & `TourClientService.java`.
   - *Ý chính*: Frontend gửi `POST /api/bookings` + Bearer JWT → Gateway (`:8080`) route qua `lb://booking-service` → `JwtAuthenticationFilter` xác thực token → `TourClientService` gọi **OpenFeign** (`@FeignClient("tour-service")`) có bọc **Resilience4j Circuit Breaker** lấy giá & `maxParticipants` → cộng tổng ghế đã đặt (trừ `CANCELLED`), nếu vượt chỗ trả `409 Conflict` → nếu đủ chỗ thì tính `totalPrice` phía server, sinh mã `BK-YYYYMMDD-NNN`, lưu snapshot tour vào `booking_db`, cuối cùng bắn event `booking.created` lên **RabbitMQ** để `notification-service` tạo thông báo bất đồng bộ.

2. **"Nếu `tour-service` bị tắt giữa chừng thì `booking-service` có bị treo hay lỗi 500 không?"**
   - *Mở file*: `booking-service/.../service/TourClientService.java` (`@CircuitBreaker` + `tourFallback`).
   - *Ý chính*: Không bị treo; Resilience4j tự kích hoạt `tourFallback` trả về JSON lỗi `503 Service Unavailable` rõ ràng cho người dùng. Có thể xem trạng thái mạch (`CLOSED`/`OPEN`) tại `http://localhost:8083/actuator/circuitbreakers`.

3. **"Tại sao dùng RabbitMQ cho Notification thay vì gọi HTTP trực tiếp từ Booking sang Notification?"**
   - *Mở file*: `booking-service/.../event/BookingEventPublisher.java` & `notification-service/.../event/BookingEventListener.java`.
   - *Ý chính*: Tách rời phụ thuộc (decoupling) và xử lý bất đồng bộ — API đặt tour trả về ngay cho người dùng mà không phải chờ tạo thông báo; nếu `notification-service` tạm dừng thì message vẫn nằm an toàn trong queue RabbitMQ chờ xử lý khi service bật lại.

4. **"Redis Cache dùng ở đâu và xử lý đồng bộ dữ liệu khi Admin sửa Tour thế nào?"**
   - *Mở file*: `tour-service/.../config/RedisCacheConfig.java` & `TourService.java`.
   - *Ý chính*: Dùng `@Cacheable` cho `GET /api/destinations` và `GET /api/tours/{id}` (TTL 10 phút). Khi Admin thêm/sửa/xóa hoặc có đánh giá mới, `@CacheEvict` tự xóa cache để tránh dữ liệu cũ. Ngoài ra có `CacheErrorHandler` nên nếu Redis tạm tắt, hệ thống tự fallback đọc PostgreSQL chứ không crash.

5. **"Làm sao truy vết 1 request đi qua nhiều service và tìm chỗ chậm?"**
   - *Ý chính*: Nhờ **Micrometer Tracing + Brave** gửi span về **Zipkin (`:9411`)** (kèm `feign-micrometer` truyền `traceId` xuyên qua OpenFeign). Mở Zipkin UI thấy rõ tổng thời gian và thời gian từng service.

6. **"Phân quyền 3 vai trò và chống xem trộm đơn người khác (IDOR) làm ra sao?"**
   - *Mở file*: `user-service/.../security/JwtUtil.java` & `booking-service/.../service/BookingService.java` (`verifyOwnership`).
   - *Ý chính*: User Service kiểm tra mật khẩu BCrypt và ký JWT (chứa `userId`, `role`, `fullName`). Các service còn lại chạy verify-only bằng cùng `jwt.secret`. Ở `booking-service`, hàm `verifyOwnership` kiểm tra `booking.userId == principal.userId` (trừ Admin), nếu khác trả `403 Forbidden`.

7. **"Vì sao mỗi service 1 database riêng? Làm sao hiển thị tên Tour trong lịch sử Booking?"**
   - *Ý chính*: Theo nguyên tắc Database-per-Service (4 DB độc lập: `user_db`, `tour_db`, `booking_db`, `notification_db`). Dùng tham chiếu logic (`user_id`, `tour_id`) và lưu **snapshot** (`tour_title`, `tour_start_date`, `tour_thumbnail_url`) khi đặt để vừa tránh N+1 call xuyên service, vừa giữ nguyên lịch sử đơn nếu sau này tour đổi tên.

8. **"Tài liệu API và kiểm tra sức khỏe các service xem ở đâu?"**
   - *Ý chính*: Mỗi service đều tích hợp **SpringDoc Swagger UI** (`:8081..:8084/swagger-ui.html`) và **Spring Boot Actuator** (`/actuator/health`).
