# Kịch Bản Thuyết Trình & Demo Trọng Tâm Code (12 Phút) — VietWander

> **Chiến lược cho môn Chuyên đề J2EE:** Lướt web nhanh **2 phút** để chứng minh sản phẩm chạy thật đủ 3 vai trò, dành **6–7 phút trọng tâm** mở thẳng **6 cụm code + UI hạ tầng** (Eureka, OpenFeign + Resilience4j, RabbitMQ, Redis, Zipkin) để ăn điểm kiến trúc và xử lý kỹ thuật.

---

## 0. Chuẩn bị trước khi lên bảng (1 phút)
1. Mở **Docker Desktop** (đợi *Engine running*), chạy `.\start-all.ps1 -Seed`.
2. **Mở sẵn 5 tab trình duyệt**:
   - Tab 1: Slide `docs/VietWander_BaoCao_J2EE.pptx`
   - Tab 2: `http://localhost:5173` *(đã đăng xuất sẵn ở Guest)*
   - Tab 3: `http://localhost:8761` *(Eureka Dashboard)*
   - Tab 4: `http://localhost:9411` *(Zipkin Tracing)*
   - Tab 5: `http://localhost:15672` *(RabbitMQ `guest`/`guest` → mở sẵn `Queues → notification.booking.queue`)*
3. **Mở sẵn 6 tab code trong IDE đúng thứ tự**:
   1. `api-gateway/src/main/resources/application.yml`
   2. `user-service/.../security/JwtUtil.java` & `booking-service/.../security/SecurityConfig.java`
   3. `booking-service/.../client/TourClient.java` & `TourClientService.java` & `BookingService.java`
   4. `booking-service/.../event/BookingEventPublisher.java` & `notification-service/.../event/BookingEventListener.java`
   5. `tour-service/.../config/RedisCacheConfig.java` & `TourService.java`
   6. `booking-service/.../exception/GlobalExceptionHandler.java`

---

## 1. Phân bổ thời gian (12 phút — dư 3 phút cho Q&A)

| Mốc giờ | Nội dung | Thời lượng |
| :--- | :--- | :---: |
| **00:00 – 02:00** | **Slide 1 → 3**: Giới thiệu đề tài, 3 vai trò & Sơ đồ kiến trúc 6 services | 2 phút |
| **02:00 – 04:00** | **Lướt nhanh Web (`localhost:5173`)**: Guest → Member (đặt tour + chuông thông báo) → Admin (Dashboard + duyệt đơn) | 2 phút |
| **04:00 – 10:30** | **Trọng tâm: Mở thẳng 6 điểm Code + Hạ tầng** (Eureka, JWT/IDOR, OpenFeign + CircuitBreaker, RabbitMQ, Redis + JPA Spec, Zipkin + Exception) | 6,5 phút |
| **10:30 – 12:00** | **Slide 4 → 6**: Tóm tắt công nghệ, kết quả, hạn chế & mời Thầy đặt câu hỏi | 1,5 phút |

---

## 2. Phần Lướt Web Nhanh (2 phút — chỉ bấm các nút chính)
1. **Guest (30s)**: Mở `/` → sang `/tours` lọc nhanh 1 địa điểm → mở `/tours/1` chỉ lịch trình & chỗ trống thực tế.
2. **Member (50s)**: Đăng nhập `minh.nguyen@vietwander.vn` / `123456` → đặt 1 tour ở `/booking/1` → chỉ **biểu tượng Chuông thông báo** trên Navbar vừa nhảy số mới.
3. **Admin (40s)**: Đăng nhập `admin@tourapp.com` / `admin123` → chỉ nhanh **Dashboard biểu đồ 12 tháng** → vào **Đơn đặt tour** bấm **Duyệt** đơn vừa tạo.

---

## 3. Trọng Tâm Demo: 6 Điểm Code + Hạ Tầng Ăn Điểm (6,5 phút)

### Điểm 1 — API Gateway & Eureka Service Discovery *(1 phút)*
- **Mở**: `api-gateway/src/main/resources/application.yml` + Tab **Eureka (`:8761`)**.
- **Trình bày**:
  - 5 service (`API-GATEWAY`, `USER-SERVICE`, `TOUR-SERVICE`, `BOOKING-SERVICE`, `NOTIFICATION-SERVICE`) tự đăng ký vào Eureka `UP`.
  - Gateway không hardcode IP/Port mà định tuyến động bằng `lb://user-service`, `lb://tour-service`, `lb://booking-service`, `lb://notification-service` + cấu hình Global CORS tập trung cho `:5173`.

### Điểm 2 — Stateless JWT, Phân quyền 3 vai trò & Chống IDOR *(1 phút)*
- **Mở**: `user-service/.../security/JwtUtil.java` + `booking-service/.../security/SecurityConfig.java` + hàm `verifyOwnership()` trong `BookingService.java`.
- **Trình bày**:
  - Chỉ `user-service` kiểm tra mật khẩu BCrypt và ký JWT (đính kèm `userId`, `role`, `fullName`).
  - Các service còn lại chạy **verify-only** (dùng chung `jwt.secret`), không phải gọi ngược `user-service` để lấy tên người dùng hay kiểm tra quyền.
  - Hàm `verifyOwnership()` chặn lỗi **IDOR**: Member A không thể xem hoặc hủy đơn của Member B (trả `403 Forbidden`).

### Điểm 3 — OpenFeign + Resilience4j Circuit Breaker + Kiểm tra chỗ trống *(1,5 phút)*
- **Mở**: `TourClient.java` → `TourClientService.java` → hàm `createBooking()` trong `BookingService.java`.
- **Trình bày**:
  - `@FeignClient(name = "tour-service")` gọi qua Eureka lấy giá người lớn/trẻ em và `maxParticipants` từ server (chống giả mạo giá từ phía client).
  - Cộng tổng số ghế đã đặt (trừ đơn `CANCELLED`); nếu vượt chỗ trống ném `409 Conflict`.
  - Bọc lời gọi Feign bằng `@CircuitBreaker(name = "tourService", fallbackMethod = "tourFallback")`: nếu `tour-service` tắt, trả ngay JSON `503` rõ ràng thay vì treo hay lỗi 500.
  - Lưu **Snapshot** (`tourTitle`, `tourStartDate`, `tourThumbnailUrl`) vào `booking_db` để hiển thị lịch sử mà không cần N+1 call sang `tour-service`.

### Điểm 4 — Giao tiếp bất đồng bộ Event-Driven với RabbitMQ *(1 phút)*
- **Mở**: `BookingEventPublisher.java` + `BookingEventListener.java` + Tab **RabbitMQ (`:15672`)**.
- **Trình bày**:
  - Khi đặt tour hoặc Admin duyệt đơn, `booking-service` bắn event JSON lên `tourapp.exchange` với routing key `booking.created` / `booking.status.updated`.
  - `notification-service` dùng `@RabbitListener(queues = "notification.booking.queue")` tiêu thụ bất đồng bộ và lưu vào `notification_db`.
  - **Câu chốt ăn điểm**: *Booking → Tour dùng OpenFeign (đồng bộ vì cần giá & chỗ trống ngay), còn Booking → Notification dùng RabbitMQ (bất đồng bộ để API đặt tour trả về nhanh và không mất thông báo nếu Notification tạm tắt).*

### Điểm 5 — Redis Cache & JPA Specification *(1 phút)*
- **Mở**: `RedisCacheConfig.java` + `TourService.java`.
- **Trình bày**:
  - Dùng `@Cacheable` cache `destinations::all` và `tours::{id}` trên Redis (TTL 10 phút), `@CacheEvict` tự xóa khi Admin sửa tour hoặc có đánh giá mới.
  - Có `CacheErrorHandler` nên nếu Redis tạm tắt, hệ thống vẫn tự fallback đọc PostgreSQL chứ không crash.
  - Có thể chạy nhanh lệnh terminal chứng minh key đang nằm thật trong Redis:
    ```powershell
    docker exec vietwander-redis redis-cli KEYS "*"
    ```
  - Chỉ hàm `searchTours()` dùng `JpaSpecificationExecutor` + `Specification<Tour>` ghép điều kiện lọc động an toàn kèm phân trang.

### Điểm 6 — Zipkin Distributed Tracing & GlobalExceptionHandler *(1 phút)*
- **Mở**: Tab **Zipkin (`:9411`)** + `GlobalExceptionHandler.java`.
- **Trình bày**:
  - Bấm **Run Query** trên Zipkin, mở 1 trace `POST /api/bookings` cho thấy 1 request đi xuyên qua `api-gateway` → `booking-service` → `tour-service` (truyền `traceId` qua `feign-micrometer`) kèm thời gian ms ở từng bước.
  - Mở `GlobalExceptionHandler` (`@RestControllerAdvice`): mọi lỗi validation/business đều trả JSON thống nhất `{ timestamp, status, error, message, fieldErrors }`.
  - *(Tùy chọn)* Mở nhanh `http://localhost:8083/swagger-ui.html` giới thiệu tài liệu OpenAPI tự động.

---

## 4. Bộ 8 Câu Hỏi Vấn Đáp Nhanh
1. **Đặt tour xử lý thế nào?** → Gateway `lb://booking-service` → Verify JWT → OpenFeign + CircuitBreaker gọi `tour-service` lấy giá & chỗ → check `remainingSeats` (`409` nếu hết) → tính `totalPrice` server-side + lưu snapshot vào `booking_db` → bắn RabbitMQ event → `notification-service` lưu thông báo.
2. **Nếu `tour-service` tắt giữa chừng?** → Resilience4j kích hoạt `tourFallback` trả `503`, xem trạng thái mạch tại `/actuator/circuitbreakers`.
3. **Tại sao dùng RabbitMQ cho Notification thay vì OpenFeign?** → Không chặn luồng đặt tour, không mất tin nhắn khi Notification tạm dừng, dễ mở rộng thêm consumer (SMS/Email) sau này.
4. **Redis Cache xử lý dữ liệu cũ thế nào?** → `@CacheEvict` khi Admin thêm/sửa/xóa hoặc có review mới + TTL 10 phút + `CacheErrorHandler` fallback DB.
5. **Truy vết request qua nhiều service bằng cách nào?** → Micrometer Tracing + Brave + `feign-micrometer` đẩy span về Zipkin (`:9411`).
6. **Phân quyền & chống IDOR làm ra sao?** → JWT ký bởi `user-service`, verify-only ở các service còn lại + `verifyOwnership()` so sánh `booking.userId` với `principal.userId`.
7. **Database-per-Service không JOIN được thì hiển thị tên Tour thế nào?** → Lưu cột snapshot (`tour_title`, `tour_start_date`, `tour_thumbnail_url`) tại thời điểm đặt.
8. **Tài liệu API và giám sát health ở đâu?** → Swagger UI (`:8081..:8084/swagger-ui.html`) và Actuator (`/actuator/health`).
