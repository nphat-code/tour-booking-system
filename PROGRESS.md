# 📊 BẢNG TIẾN ĐỘ DỰ ÁN (PROJECT PROGRESS TRACKER)

> **Dự án**: Website Bán Tour Du Lịch (Kiến trúc Microservices - Spring Boot + React)  
> **Cập nhật lần cuối**: 06/12/2026  
> **Trạng thái tổng thể**: `Hoàn tất Phase 1 (đã chạy & test thực tế)` — Chuyển sang Phase 2 (`tour-service` & `booking-service`)  
> **Tài liệu tham chiếu**: [implementation_plan.md](./implementation_plan.md) | [note.txt](./note.txt) | [notes.txt](./notes.txt) | [Mau_BaoCaoDoAnJava_MinieShop.md](./Mau_BaoCaoDoAnJava_MinieShop.md)

---

## 🧭 Tổng Quan Tiến Độ

| Module / Service | Port | Tiến độ | Trạng thái | Ghi chú |
|:---|:---:|:---:|:---:|:---|
| **Database Schemas** | `5432` | **100%** | ✅ Xong | PostgreSQL 18, 3 DB đã đồng bộ đầy đủ cột snapshot |
| **Parent POM & Config** | `-` | **100%** | ✅ Xong | Java 17, Spring Boot 3.3.3, Maven wrapper, đã bật `-parameters` |
| **API Gateway** | `8080` | **100%** | ✅ Đã chạy & test | Route 3 services + `/uploads/**` + CORS hoạt động ổn định |
| **User Service** | `8081` | **100%** | ✅ Đã chạy & test | 7/7 REST API + `GlobalExceptionHandler` + `fullName` trong JWT |
| **Tour Service** | `8082` | **100%** | ✅ Đã chạy & test | CRUD Tour/Destination/Review, Search/Filter/Pagination, Upload ảnh & serve `/uploads/**` |
| **Booking Service** | `8083` | **100%** | ✅ Đã chạy & test | Đặt/hủy tour, **OpenFeign** + Eureka, chống IDOR, duyệt đơn, thống kê, Swagger + Actuator |
| **Discovery Server (Eureka)** | `8761` | **100%** | ✅ Đã chạy & test | Service Registry (`http://localhost:8761`), Gateway định tuyến `lb://...` |
| **Frontend (React + Vite)**| `5173` | **100%** | ✅ Đã chạy & build | 14 trang (Guest, Member, Admin), thiết kế Editorial Tropical Modernism, Tailwind v4 + Recharts |
| **Seed Data, E2E & Báo cáo** | `-` | **75%** | 🟢 Sản phẩm xong | Đã seed 8 điểm đến, 12 tour, 37 lịch trình, 12 review, 14 booking (`seed_rich.sql`). Còn viết báo cáo + slide |

---

## 🎯 VIỆC CẦN LÀM TIẾP THEO (NEXT UP)

> Mở IDE lên → Nhìn vào đây → Bắt tay làm ngay.

1. 👉 **Khối 1 — Polish `user-service`, `api-gateway` & `database/init.sql`**:
   - [ ] Thêm `GlobalExceptionHandler` trả JSON lỗi chuẩn cho `user-service`
   - [ ] Đính kèm `fullName` vào JWT claims trong `JwtUtil`
   - [ ] Cập nhật `database/init.sql` (thêm `reviewer_name` ở `reviews`, snapshot `tour_title`/`tour_start_date`/`tour_thumbnail_url` ở `bookings`)
   - [ ] Thêm route `/uploads/**` vào `api-gateway`
2. 👉 **Khối 2 — Triển khai hoàn chỉnh `tour-service` (`:8082`)**:
   - [ ] Bổ sung `spring-boot-starter-security` vào `pom.xml` + `GlobalExceptionHandler`
   - [ ] Cấu hình JWT Security (verify-only)
   - [ ] Entities: `Destination`, `Tour`, `TourImage`, `TourSchedule`, `Review`
   - [ ] CRUD Tour (kèm ảnh & lịch trình), CRUD Destination, Review (có `averageRating`), Search/Filter/Pagination
   - [ ] Upload ảnh thực tế (`POST /api/tours/upload` + serve `/uploads/**`)
   - [ ] Chạy & test full qua Gateway `:8080`
3. 👉 **Khối 3 — Triển khai hoàn chỉnh `booking-service` (`:8083`)**:
   - [ ] Bổ sung `spring-boot-starter-security` vào `pom.xml` + `GlobalExceptionHandler` + JWT Security
   - [ ] Entity `Booking` (kèm snapshot tour), Repository, Service, Controller
   - [ ] Giao tiếp `RestTemplate` sang `tour-service`: lấy giá, kiểm tra chỗ trống thực tế (`remainingSlots`), chống IDOR
   - [ ] API: Đặt tour, Lịch sử/Chi tiết, Hủy, Số chỗ đã đặt, Admin duyệt + cập nhật `paymentStatus`, Thống kê tổng + 12 tháng + top tour
4. 👉 **Khối 4 — Dựng `frontend` React + Vite + Tailwind + Recharts (`:5173`)**:
   - [ ] Cài `react`, `react-dom`, `@vitejs/plugin-react`, `tailwindcss`, `recharts`
   - [ ] Hoàn thiện toàn bộ trang Guest, Member, Admin

---

## ⚠️ VẤN ĐỀ ĐÃ BIẾT / RỦI RO (BLOCKERS)

| # | Vấn đề | Mức độ | Trạng thái / Hành động |
|---|---|---|---|
| 1 | ~~Chưa test chạy bất kỳ service nào~~ | ✅ Đã xong | Đã cài & chạy PostgreSQL 18 + `user-service` + `api-gateway`, 7/7 API PASS |
| 2 | **Frontend `package.json` thiếu `react` + `react-dom` + Tailwind + Recharts** | 🔴 Cao | Cài đầy đủ khi bắt đầu Khối 4 |
| 3 | **Frontend `main.ts` vẫn là template Vite mặc định** | 🟡 Trung bình | Viết lại `main.jsx` + `App.jsx` khi bắt đầu Khối 4 |
| 4 | **`tour-service` và `booking-service` thiếu `spring-boot-starter-security`** | 🔴 Cao | Bổ sung ngay khi triển khai Khối 2 & 3 |
| 5 | **Thiếu `GlobalExceptionHandler` ở các service** | 🟡 Trung bình | Bổ sung `@RestControllerAdvice` trả JSON lỗi chuẩn ở cả 3 service |
| 6 | **JWT secret cứng trong `application.yml`** | 🟢 Thấp | Hỗ trợ đọc từ env `${JWT_SECRET:...}` khi cấu hình chung |

---

## 📝 BẢNG CHECKLIST CHI TIẾT TỪNG MODULE

### 1. Database & Hạ Tầng
- [x] Tạo [`database/init.sql`](./database/init.sql) cho PostgreSQL
- [x] Schema `user_db` — bảng `users`
- [x] Schema `tour_db` — bảng `destinations`, `tours`, `tour_images`, `tour_schedules`, `reviews`
- [x] Schema `booking_db` — bảng `bookings`
- [x] Multi-module root [`pom.xml`](./pom.xml) (Java 17, Spring Boot 3.3.3, Spring Cloud 2023.0.3)

### 2. API Gateway (`:8080`)
- [x] Khởi tạo project — [`ApiGatewayApplication.java`](./api-gateway/src/main/java/com/tourapp/gateway/ApiGatewayApplication.java)
- [x] Cấu hình route [`application.yml`](./api-gateway/src/main/resources/application.yml):
  - [x] `/api/users/**` ➔ `:8081`
  - [x] `/api/tours/**`, `/api/destinations/**` ➔ `:8082`
  - [x] `/api/bookings/**` ➔ `:8083`
- [x] Global CORS cho `:5173`
- [ ] Test chạy thực tế (phụ thuộc: PostgreSQL + 3 services đều phải chạy)

### 3. User Service (`:8081`) — ✅ Xong Core
- [x] Entity [`User.java`](./user-service/src/main/java/com/tourapp/user/model/User.java) + Enum [`Role.java`](./user-service/src/main/java/com/tourapp/user/model/Role.java)
- [x] [`UserRepository.java`](./user-service/src/main/java/com/tourapp/user/repository/UserRepository.java) (`findByEmail`, `existsByEmail`)
- [x] DTOs:
  - [x] [`LoginRequest.java`](./user-service/src/main/java/com/tourapp/user/dto/LoginRequest.java)
  - [x] [`RegisterRequest.java`](./user-service/src/main/java/com/tourapp/user/dto/RegisterRequest.java)
  - [x] [`UpdateProfileRequest.java`](./user-service/src/main/java/com/tourapp/user/dto/UpdateProfileRequest.java)
  - [x] [`UserResponse.java`](./user-service/src/main/java/com/tourapp/user/dto/UserResponse.java)
  - [x] [`AuthResponse.java`](./user-service/src/main/java/com/tourapp/user/dto/AuthResponse.java)
- [x] Security:
  - [x] [`JwtUtil.java`](./user-service/src/main/java/com/tourapp/user/security/JwtUtil.java) — sinh & verify JWT (24h)
  - [x] [`JwtAuthenticationFilter.java`](./user-service/src/main/java/com/tourapp/user/security/JwtAuthenticationFilter.java) — đọc Bearer token
  - [x] [`SecurityConfig.java`](./user-service/src/main/java/com/tourapp/user/security/SecurityConfig.java) — BCrypt + phân quyền
- [x] [`UserService.java`](./user-service/src/main/java/com/tourapp/user/service/UserService.java)
- [x] [`UserController.java`](./user-service/src/main/java/com/tourapp/user/controller/UserController.java) — 7 APIs:
  - [x] `POST /api/users/register`
  - [x] `POST /api/users/login`
  - [x] `GET /api/users/me`
  - [x] `PUT /api/users/me`
  - [x] `GET /api/users` (ADMIN)
  - [x] `PUT /api/users/{id}/status` (ADMIN)
  - [x] `GET /api/users/{id}` (ADMIN)

### 4. Tour Service (`:8082`) — 🔴 Chưa triển khai
- [x] Khởi tạo project [`TourServiceApplication.java`](./tour-service/src/main/java/com/tourapp/tour/TourServiceApplication.java) + [`application.yml`](./tour-service/src/main/resources/application.yml)
- [ ] ⚠️ Bổ sung `spring-boot-starter-security` vào [`pom.xml`](./tour-service/pom.xml)
- [ ] Cấu hình JWT Security (chỉ verify token, không tạo token):
  - [ ] `JwtUtil.java` (copy từ user-service, bỏ phần generateToken)
  - [ ] `JwtAuthenticationFilter.java`
  - [ ] `SecurityConfig.java` (phân quyền: PUBLIC cho GET, ADMIN cho POST/PUT/DELETE, MEMBER cho review)
- [ ] Tạo Entities:
  - [ ] `Destination` (id, name, description, image_url)
  - [ ] `Tour` (id, title, description, destination_id, duration, price, dates,...)
  - [ ] `TourImage` (id, tour_id, image_url, caption, sort_order)
  - [ ] `TourSchedule` (id, tour_id, day_number, title, description)
  - [ ] `Review` (id, tour_id, user_id, rating 1-5, comment)
- [ ] Tạo Repositories (JPA)
- [ ] Tạo DTOs (Request + Response cho mỗi entity)
- [ ] Viết Service layer
- [ ] APIs PUBLIC (Guest xem được):
  - [ ] `GET /api/destinations` — Danh sách điểm đến
  - [ ] `GET /api/tours` — Danh sách tour (phân trang)
  - [ ] `GET /api/tours/{id}` — Chi tiết tour + lịch trình + ảnh + đánh giá
  - [ ] `GET /api/tours/search?keyword=&dest=&minPrice=&maxPrice=` — Tìm kiếm & lọc
  - [ ] `GET /api/tours/{id}/reviews` — Danh sách đánh giá
- [ ] APIs MEMBER:
  - [ ] `POST /api/tours/{id}/reviews` — Viết đánh giá (rating + comment)
- [ ] APIs ADMIN:
  - [ ] `POST /api/destinations` — Thêm điểm đến mới
  - [ ] `POST /api/tours` — Tạo tour mới (kèm lịch trình + ảnh)
  - [ ] `PUT /api/tours/{id}` — Cập nhật tour
  - [ ] `DELETE /api/tours/{id}` — Xóa tour (soft delete hoặc hard delete)

### 5. Booking Service (`:8083`) — 🔴 Chưa triển khai
- [x] Khởi tạo project [`BookingServiceApplication.java`](./booking-service/src/main/java/com/tourapp/booking/BookingServiceApplication.java) + [`application.yml`](./booking-service/src/main/resources/application.yml)
- [x] Đã khai báo `RestTemplate` bean trong Application class
- [ ] ⚠️ Bổ sung `spring-boot-starter-security` vào [`pom.xml`](./booking-service/pom.xml)
- [ ] Cấu hình JWT Security (chỉ verify token):
  - [ ] `JwtUtil.java`
  - [ ] `JwtAuthenticationFilter.java`
  - [ ] `SecurityConfig.java` (MEMBER cho đặt/hủy, ADMIN cho duyệt/thống kê)
- [ ] Entity `Booking` (booking_code, user_id, tour_id, num_adults/children, total_price, status, payment)
- [ ] `BookingRepository`
- [ ] DTOs (BookingRequest, BookingResponse, StatsResponse,...)
- [ ] Gọi REST nội bộ sang `tour-service`:
  - [ ] Lấy thông tin tour (giá, tên) để tính tổng tiền
  - [ ] Kiểm tra tour còn slot trống (`max_participants` - số booking hiện tại)
- [ ] Sinh mã booking tự động (format: `BK-YYYYMMDD-NNN`)
- [ ] APIs MEMBER:
  - [ ] `POST /api/bookings` — Đặt tour mới
  - [ ] `GET /api/bookings/my` — Lịch sử booking của tôi
  - [ ] `GET /api/bookings/my/{id}` — Chi tiết 1 booking
  - [ ] `PUT /api/bookings/my/{id}/cancel` — Hủy booking
- [ ] APIs ADMIN:
  - [ ] `GET /api/bookings` — Toàn bộ danh sách booking
  - [ ] `PUT /api/bookings/{id}/status` — Duyệt/Hủy/Hoàn thành booking
  - [ ] `GET /api/bookings/stats` — Thống kê doanh thu tổng
  - [ ] `GET /api/bookings/stats/monthly` — Doanh thu theo tháng

### 6. Frontend (React + Vite) — 🔴 Chưa triển khai

#### 6.1 Setup & Cấu hình
- [x] Khởi tạo Vite project, cài `axios`, `react-router-dom`, `lucide-react`
- [x] [`axiosClient.js`](./frontend/src/api/axiosClient.js) — tự gắn Bearer Token, trỏ về Gateway `:8080`
- [x] [`AuthContext.jsx`](./frontend/src/context/AuthContext.jsx) — `login()`, `register()`, `logout()`
- [ ] ⚠️ Cài `react` + `react-dom` (thiếu trong `package.json`)
- [ ] ⚠️ Viết lại `main.jsx` + `App.jsx` (hiện là template Vite mặc định)
- [ ] Cấu hình React Router (routes cho guest/member/admin)

#### 6.2 Layout & Shared Components
- [ ] `Navbar.jsx` — Header với logo, menu, nút đăng nhập/avatar
- [ ] `Footer.jsx` — Thông tin liên hệ, link nhanh
- [ ] `AdminSidebar.jsx` — Menu sidebar cho trang quản trị
- [ ] `ProtectedRoute.jsx` — Chặn truy cập nếu chưa đăng nhập / sai role
- [ ] `LoadingSpinner.jsx` — Hiệu ứng loading
- [ ] `StarRating.jsx` — Component hiển thị/chọn sao đánh giá
- [ ] `TourCard.jsx` — Card hiển thị tour trong danh sách
- [ ] `TourFilter.jsx` — Bộ lọc tìm kiếm tour (giá, điểm đến, ngày)

#### 6.3 Trang GUEST (3+ màn hình — không cần đăng nhập)
- [ ] `HomePage.jsx` — Banner + Tour nổi bật + Điểm đến phổ biến
- [ ] `TourDetailPage.jsx` — Chi tiết tour + Lịch trình + Ảnh + Đánh giá
- [ ] `SearchPage.jsx` — Tìm kiếm & Lọc tour
- [ ] `LoginPage.jsx` — Form đăng nhập
- [ ] `RegisterPage.jsx` — Form đăng ký

#### 6.4 Trang MEMBER (3+ màn hình — cần đăng nhập)
- [ ] `BookingPage.jsx` — Form đặt tour (chọn số người, điền thông tin liên hệ)
- [ ] `MyBookingsPage.jsx` — Danh sách lịch sử đặt tour
- [ ] `BookingDetailPage.jsx` — Chi tiết 1 booking + nút Hủy
- [ ] `ProfilePage.jsx` — Xem & chỉnh sửa thông tin cá nhân
- [ ] `ReviewPage.jsx` — Form viết đánh giá cho tour đã đi

#### 6.5 Trang ADMIN (3+ màn hình — cần role ADMIN)
- [ ] `DashboardPage.jsx` — Thống kê doanh thu + biểu đồ theo tháng + tổng quan
- [ ] `ManageToursPage.jsx` — Danh sách tour + Thêm/Sửa/Xóa tour
- [ ] `ManageBookingsPage.jsx` — Danh sách đơn đặt + Duyệt/Hủy
- [ ] `ManageUsersPage.jsx` — Danh sách tài khoản + Khóa/Mở

### 7. Hoàn Thiện & Nộp Bài (Phase 4)
- [ ] Seed dữ liệu đẹp: 5+ điểm đến, 10-15 tour thật với hình ảnh
- [ ] Test end-to-end: Chạy đồng thời 4 backend + 1 frontend
- [ ] Kiểm tra luồng Guest: Trang chủ → Xem tour → Tìm kiếm → Đăng ký
- [ ] Kiểm tra luồng Member: Đăng nhập → Đặt tour → Xem lịch sử → Hủy → Đánh giá
- [ ] Kiểm tra luồng Admin: Đăng nhập admin → Tạo tour → Duyệt booking → Xem thống kê
- [ ] Responsive design (mobile / tablet / desktop)
- [ ] Fix bugs & polish UI
- [ ] Chuẩn bị demo scenario
- [ ] Viết báo cáo đồ án

---

## 📜 NHẬT KÝ THAY ĐỔI (CHANGELOG)

* **06/12/2026** *(v4)*:
  - Hoàn tất chạy & kiểm thử thực tế PostgreSQL 18 + `user-service` + `api-gateway` (7/7 API PASS)
  - Sửa 3 lỗi nền tảng: thứ tự rule `SecurityConfig` (`/api/users/me`), BCrypt hash chuẩn cho `admin123` trong `init.sql`, và bật `<parameters>true</parameters>` trong root `pom.xml`
  - Chuyển mẫu báo cáo sang [Mau_BaoCaoDoAnJava_MinieShop.md](./Mau_BaoCaoDoAnJava_MinieShop.md) (kèm 54 ảnh)
  - Nâng cấp [implementation_plan.md](./implementation_plan.md) theo định hướng hoàn chỉnh & tối ưu: bổ sung `GlobalExceptionHandler`, `fullName` trong JWT, snapshot dữ liệu liên service, upload ảnh thật (`/uploads/**`), CRUD đầy đủ cho Destination, bảo vệ IDOR, và Frontend React + Tailwind + Recharts
* **20/09/2026** *(v3)*:
  - Bổ sung task JWT Security cho tour-service và booking-service
  - Thêm API thiếu: `GET /api/bookings/stats/monthly`
  - Thêm checklist Layout & Shared Components (Navbar, Footer, ProtectedRoute,...)
  - Thêm Phase 4: Seed data, E2E testing, responsive, báo cáo
  - Thêm task kiểm tra slot trống khi đặt tour
  - Thêm blocker: thiếu `spring-boot-starter-security` trong POM tour/booking
  - Đổi tên ReviewModal → ReviewPage cho nhất quán với implementation_plan
* **20/09/2026** *(v2)*:
  - Điều chỉnh % tiến độ sát thực tế, thêm link source code, thêm mục Blockers
* **20/09/2026** *(v1)*:
  - Tạo file [PROGRESS.md](./PROGRESS.md) theo dõi tiến độ tập trung
* **19/09/2026** *(Commit `91122b9`)*:
  - Khởi tạo Parent POM quản lý 4 modules Spring Boot
  - Viết `database/init.sql` khởi tạo 3 cơ sở dữ liệu
  - Cấu hình API Gateway routing và Global CORS
  - **Hoàn thành toàn bộ `user-service`**: 7 REST APIs, JWT Auth, Security, BCrypt
  - Scaffold khung `tour-service` và `booking-service` (chỉ Application + yml)
  - Khởi tạo `frontend` Vite với `axiosClient` và `AuthContext`
* **18/09/2026** *(Commit `462dda1`)*:
  - Lập kế hoạch chi tiết [implementation_plan.md](./implementation_plan.md)
