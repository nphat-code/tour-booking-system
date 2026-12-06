# BÁO CÁO ĐỒ ÁN HỌC PHẦN

**BỘ GIÁO DỤC VÀ ĐÀO TẠO**  
**TRƯỜNG ĐẠI HỌC ...** *(điền tên trường)*

---

## ĐỒ ÁN HỌC PHẦN: LẬP TRÌNH ỨNG DỤNG VỚI JAVA (J2EE)

### ĐỀ TÀI: XÂY DỰNG WEBSITE BÁN TOUR DU LỊCH — VIETWANDER (KIẾN TRÚC MICROSERVICES)

- **Ngành**: Công Nghệ Thông Tin
- **Chuyên ngành**: Công Nghệ Phần Mềm
- **Giảng viên hướng dẫn**: Thầy Nguyễn Thanh Phước
- **Sinh viên thực hiện**: *(Điền Họ tên — MSSV)*
- **TP. Hồ Chí Minh, tháng 12 năm 2026**

---

# LỜI CAM ĐOAN

Em xin cam đoan nội dung Đồ Án Học Phần Lập Trình Ứng Dụng Với Java *"Xây dựng Website Bán Tour Du Lịch — VietWander"* là sản phẩm do em trực tiếp thực hiện. Những nội dung được trình bày trong báo cáo là kết quả của quá trình học tập, tìm hiểu và triển khai thực tế. Tất cả tài liệu tham khảo đều có nguồn gốc rõ ràng và được trích dẫn đầy đủ.

Em xin chịu trách nhiệm về lời cam đoan của mình.

*TP. Hồ Chí Minh, ngày ... tháng 12 năm 2026*  
**Người cam đoan**

---

# DANH MỤC CÁC HÌNH VẼ

- Hình 1: Kiến trúc hệ thống Microservices (API Gateway + 3 Services + 3 Databases)
- Hình 2: Sơ đồ cơ sở dữ liệu (ERD) của 3 database (`user_db`, `tour_db`, `booking_db`)
- Hình 3: Cấu trúc thư mục dự án Backend (Multi-module Maven)
- Hình 4: Cấu trúc thư mục dự án Frontend (React + Vite)
- Hình 5: Giao diện đăng nhập
- Hình 6: Giao diện đăng ký tài khoản
- Hình 7: Giao diện hồ sơ cá nhân
- Hình 8: Giao diện quản trị — Dashboard thống kê doanh thu 12 tháng
- Hình 9: Giao diện quản trị — Danh sách và thêm/sửa tour (kèm upload ảnh & lịch trình)
- Hình 10: Giao diện quản trị — Quản lý điểm đến
- Hình 11: Giao diện quản trị — Quản lý đơn đặt tour (duyệt/hủy/xác nhận thanh toán)
- Hình 12: Giao diện quản trị — Quản lý tài khoản người dùng
- Hình 13: Giao diện người dùng — Trang chủ
- Hình 14: Giao diện người dùng — Tìm kiếm, lọc và sắp xếp tour
- Hình 15: Giao diện người dùng — Chi tiết tour, lịch trình và đánh giá
- Hình 16: Giao diện người dùng — Đặt tour và chọn phương thức thanh toán
- Hình 17: Giao diện người dùng — Danh sách lịch sử đơn đặt tour
- Hình 18: Giao diện người dùng — Chi tiết phiếu xác nhận đặt tour và hủy đơn

---

# CHƯƠNG 1: YÊU CẦU CHỨC NĂNG

## 1.1 Mô tả các chức năng của hệ thống

### 1.1.1 Các chức năng cơ bản

- **Đối với nhóm người dùng chưa đăng nhập (Guest / Khách vãng lai):**
  - Xem trang chủ gồm danh sách điểm đến và các tour đang mở bán.
  - Tìm kiếm tour theo từ khóa, lọc theo điểm đến, khoảng giá (từ – đến), sắp xếp (mới nhất, giá tăng/giảm dần, ngày khởi hành sớm) và phân trang.
  - Xem chi tiết một tour: hình ảnh, mô tả, lịch trình chi tiết từng ngày, giá người lớn/trẻ em, số chỗ còn trống và danh sách đánh giá từ khách đã đi.
  - Đăng ký tài khoản thành viên mới hoặc đăng nhập vào hệ thống.

- **Đối với nhóm người dùng thành viên (Member — cần đăng nhập):**
  - Sử dụng toàn bộ chức năng của nhóm Khách.
  - Đặt tour trực tuyến: chọn số lượng người lớn/trẻ em (tự tính tổng tiền), nhập thông tin liên hệ, ghi chú yêu cầu đặc biệt và chọn phương thức thanh toán (tiền mặt, chuyển khoản ngân hàng, ví MoMo).
  - Xem danh sách lịch sử các đơn đặt tour của cá nhân.
  - Xem chi tiết phiếu xác nhận đặt tour (mã đơn `BK-YYYYMMDD-NNN`, trạng thái đơn, trạng thái thanh toán) và hủy đơn khi đơn ở trạng thái `PENDING` hoặc `CONFIRMED`.
  - Gửi đánh giá (1–5 sao) và bình luận cho tour.
  - Xem và cập nhật thông tin hồ sơ cá nhân (họ tên, số điện thoại, ảnh đại diện).

- **Đối với nhóm người dùng quản trị (Admin — tài khoản phân quyền `ADMIN`):**
  - Xem trang tổng quan (Dashboard): tổng doanh thu đã xác nhận, tổng số đơn, tổng số hành khách, số đơn chờ duyệt, biểu đồ cột doanh thu 12 tháng theo năm và danh sách top 5 tour có doanh thu cao nhất.
  - Quản lý điểm đến: xem danh sách (kèm số lượng tour thuộc điểm đến), thêm mới, chỉnh sửa và xóa (chặn xóa nếu đang có tour tham chiếu).
  - Quản lý tour du lịch: xem tất cả tour (bao gồm tour tạm ẩn), thêm mới, chỉnh sửa thông tin, lịch trình nhiều ngày, tải ảnh lên từ máy hoặc dán URL ảnh, bật/tắt trạng thái mở bán và xóa tour.
  - Quản lý đơn đặt tour: xem toàn bộ đơn đặt, lọc theo trạng thái (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`), duyệt đơn, xác nhận đã thu tiền (`PAID`), đánh dấu hoàn thành hoặc hủy đơn.
  - Quản lý tài khoản người dùng: xem danh sách tài khoản và khóa/mở khóa trạng thái hoạt động (`isActive`).

### 1.1.2 Các kỹ thuật và chức năng đã áp dụng

- Xây dựng theo kiến trúc **Microservices (Web App 3)**: 1 ứng dụng Frontend SPA (React + Vite) giao tiếp qua **Spring Cloud Gateway (`:8080`)**, đăng ký và định tuyến động qua **Spring Cloud Netflix Eureka (`:8761`)** đến 4 dịch vụ nghiệp vụ độc lập: **User Service (`:8081`)**, **Tour Service (`:8082`)**, **Booking Service (`:8083`)** và **Notification Service (`:8084`)**.
- Tách **4 cơ sở dữ liệu PostgreSQL độc lập** (`user_db`, `tour_db`, `booking_db`, `notification_db`) theo mô hình Database-per-Service.
- Tích hợp hạ tầng Docker Compose gồm **Redis (`:6379`)** để cache danh sách điểm đến và chi tiết tour (`@Cacheable` / `@CacheEvict`), **RabbitMQ (`:5672` / `:15672`)** để xử lý sự kiện đặt/cập nhật đơn bất đồng bộ sang Notification Service, và **Zipkin (`:9411`)** thu thập Distributed Tracing (Micrometer) xuyên suốt các service.
- Bọc lời gọi **OpenFeign** từ Booking Service sang Tour Service bằng **Resilience4j Circuit Breaker** để trả fallback `503` khi Tour Service gián đoạn.
- Xác thực không trạng thái bằng **Spring Security + JWT (`jjwt`) + mã hóa mật khẩu BCrypt**; chỉ User Service cấp token, hai service còn lại tự xác minh token độc lập và kiểm tra quyền (`ROLE_ADMIN` / `authenticated`).
- Kiểm tra quyền sở hữu tài nguyên (chống IDOR) ở Booking Service: thành viên chỉ được xem và hủy các đơn thuộc về chính mình.
- Giao tiếp liên service bằng **Spring Cloud OpenFeign (`@FeignClient("tour-service")`)**: Booking Service gọi sang Tour Service thông qua Eureka để lấy giá chính xác từ server và kiểm tra số chỗ còn trống thực tế trước khi tạo đơn (trả `HTTP 409 Conflict` nếu vượt số chỗ).
- Tích hợp **SpringDoc OpenAPI (Swagger UI)** cho tài liệu API trực quan và **Spring Boot Actuator** (`/actuator/health`) giám sát trạng thái các service.
- Tìm kiếm và lọc đa tiêu chí bằng **Spring Data JPA `Specification`** kết hợp phân trang và sắp xếp.
- Hỗ trợ **upload ảnh cục bộ** trong Tour Service và phục vụ ảnh tĩnh qua đường dẫn `/uploads/**` đi qua API Gateway.
- Chuẩn hóa phản hồi lỗi bằng **`@RestControllerAdvice` (`GlobalExceptionHandler`)** ở cả 3 service, trả JSON thống nhất `{ timestamp, status, error, message, fieldErrors }`.

---

# CHƯƠNG 2: THIẾT KẾ

## 2.1 Kiến trúc hệ thống

> *[Chèn Hình 1: xuất từ sơ đồ kiến trúc trong `docs/architecture-and-erd.md` hoặc Slide 3 của `docs/VietWander_BaoCao_J2EE.pptx`]*

*Hình 1: Kiến trúc hệ thống Microservices VietWander*

## 2.2 Cơ sở dữ liệu

Hệ thống sử dụng PostgreSQL 18 với 3 cơ sở dữ liệu tách biệt:
1. **`user_db`**: bảng `users` lưu thông tin tài khoản, mật khẩu băm BCrypt, vai trò (`GUEST`, `MEMBER`, `ADMIN`) và trạng thái hoạt động.
2. **`tour_db`**: gồm 5 bảng `destinations`, `tours`, `tour_images`, `tour_schedules` và `reviews` (lưu `user_id` tham chiếu logic và `reviewer_name` trích từ JWT).
3. **`booking_db`**: bảng `bookings` lưu đơn đặt tour, mã đơn duy nhất, trạng thái đơn, trạng thái thanh toán và bản sao thông tin tour tại thời điểm đặt (`tour_title`, `tour_start_date`, `tour_thumbnail_url`).

> *[Chèn Hình 2: xuất từ sơ đồ ERD trong `docs/architecture-and-erd.md`]*

*Hình 2: Sơ đồ cơ sở dữ liệu (ERD)*

## 2.3 Cấu trúc dự án

### 2.3.1 Backend (Multi-module Maven — Spring Boot 3.3.3, Java 17)

```text
Project/
├── pom.xml                           # Parent POM quản lý 4 module
├── database/
│   ├── init.sql                      # Script khởi tạo 3 database
│   └── seed_rich.sql                 # Dữ liệu mẫu (8 điểm đến, 12 tour, 14 booking)
├── discovery-server/                 # :8761 — Spring Cloud Netflix Eureka Server
├── api-gateway/                      # :8080 — Spring Cloud Gateway (lb:// Routing + CORS)
├── user-service/                     # :8081 — controller, dto, exception, model, repository, security, service
├── tour-service/                     # :8082 — config, controller, dto, exception, model, repository, security, service, uploads/
├── booking-service/                  # :8083 — OpenFeign, Resilience4j, RabbitMQ Publisher, Stats
├── notification-service/             # :8084 — RabbitMQ Consumer, Thông báo Member
└── docker-compose.yml                # Redis (:6379), Zipkin (:9411), RabbitMQ (:5672/:15672)
```

> *[Chèn Hình 3: ảnh chụp cây thư mục Backend trong IDE]*

*Hình 3: Cấu trúc thư mục dự án Backend*

### 2.3.2 Frontend (React 19 + Vite 8 + Tailwind CSS v4 + Recharts)

```text
frontend/src/
├── api/axiosClient.js                # Cấu hình Axios trỏ về Gateway :8080 + gắn Bearer JWT
├── context/
│   ├── AuthContext.jsx               # Quản lý trạng thái đăng nhập / người dùng
│   └── ToastContext.jsx              # Thông báo phản hồi
├── utils/format.js                   # Định dạng tiền VNĐ, ngày, ánh xạ trạng thái & URL ảnh
├── components/
│   ├── layout/ (Navbar, Footer, AdminLayout)
│   ├── common/ (ProtectedRoute, StarRating)
│   └── tour/   (TourCard)
└── pages/
    ├── guest/  (HomePage, SearchPage, TourDetailPage, LoginPage, RegisterPage)
    ├── member/ (BookingPage, MyBookingsPage, BookingDetailPage, ProfilePage)
    └── admin/  (DashboardPage, ManageToursPage, ManageDestinationsPage, ManageBookingsPage, ManageUsersPage)
```

> *[Chèn Hình 4: ảnh chụp cây thư mục Frontend trong IDE]*

*Hình 4: Cấu trúc thư mục dự án Frontend*

## 2.4 Giao diện

> *Hướng dẫn chụp nhanh: chạy `.\start-all.ps1`, mở `http://localhost:5173` và chụp lần lượt theo danh sách URL bên dưới.*

- *[Chèn Hình 5: Giao diện đăng nhập — `/login`]*
- *[Chèn Hình 6: Giao diện đăng ký — `/register`]*
- *[Chèn Hình 7: Giao diện hồ sơ cá nhân — `/profile`]*

### 2.4.1 Giao diện quản trị (đăng nhập `admin@tourapp.com` / `admin123`)

- *[Chèn Hình 8: Dashboard thống kê doanh thu 12 tháng & Top tour — `/admin`]*
- *[Chèn Hình 9: Quản lý tour & modal thêm/sửa tour có upload ảnh — `/admin/tours`]*
- *[Chèn Hình 10: Quản lý điểm đến — `/admin/destinations`]*
- *[Chèn Hình 11: Quản lý đơn đặt tour — `/admin/bookings`]*
- *[Chèn Hình 12: Quản lý người dùng — `/admin/users`]*

### 2.4.2 Giao diện người dùng (Guest & Member `minh.nguyen@vietwander.vn` / `123456`)

- *[Chèn Hình 13: Trang chủ — `/`]*
- *[Chèn Hình 14: Trang tìm kiếm và lọc tour — `/tours`]*
- *[Chèn Hình 15: Trang chi tiết tour, lịch trình và đánh giá — `/tours/1`]*
- *[Chèn Hình 16: Trang đặt tour và chọn phương thức thanh toán — `/booking/1`]*
- *[Chèn Hình 17: Trang lịch sử đơn đặt tour — `/my-bookings`]*
- *[Chèn Hình 18: Trang chi tiết phiếu xác nhận đơn đặt và nút hủy — `/my-bookings/1`]*

---

# CHƯƠNG 3: KẾT LUẬN

## 3.1 Phần trăm đóng góp của từng thành viên

| STT | Họ và tên | MSSV | Công việc thực hiện | Đánh giá (%) |
| :---: | :--- | :--- | :--- | :---: |
| 1 | *(Điền họ tên của bạn)* | *(MSSV)* | Thiết kế kiến trúc, cơ sở dữ liệu, xây dựng 4 Backend services, Frontend React và báo cáo | 100% |

## 3.2 Hạn chế và hướng phát triển

### Một số hạn chế hiện tại
- Chức năng thanh toán (`BANK_TRANSFER`, `MOMO`, `CASH`) mới dừng ở mức chọn phương thức và xác nhận trạng thái thanh toán thủ công từ Admin, chưa tích hợp webhook thanh toán trực tuyến thật.
- Chưa có chức năng gửi email tự động khi đặt tour thành công hoặc quên mật khẩu.
- Các dịch vụ hiện kết nối qua địa chỉ cổng cố định trên máy cục bộ (`localhost:8081..8083`), chưa triển khai Service Discovery và đóng gói container.

### Hướng phát triển tiếp theo
- Tích hợp cổng thanh toán trực tuyến (VNPay / MoMo sandbox) có xử lý callback tự động cập nhật `payment_status`.
- Bổ sung `notification-service` để gửi email xác nhận đơn đặt tour và khôi phục mật khẩu.
- Đóng gói cả 6 Spring Boot services và Frontend thành container Docker để triển khai trên môi trường cloud.

---

# TÀI LIỆU THAM KHẢO

- [1] Spring Boot Documentation — https://spring.io/projects/spring-boot
- [2] Spring Cloud Gateway Documentation — https://spring.io/projects/spring-cloud-gateway
- [3] Spring Security Documentation — https://spring.io/projects/spring-security
- [4] PostgreSQL 18 Documentation — https://www.postgresql.org/docs/
- [5] React Documentation — https://react.dev/
- [6] Vite Documentation — https://vite.dev/
- [7] Tailwind CSS Documentation — https://tailwindcss.com/
- [8] Recharts Documentation — https://recharts.org/

