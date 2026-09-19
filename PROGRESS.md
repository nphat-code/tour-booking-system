# 📊 BẢNG TIẾN ĐỘ DỰ ÁN (PROJECT PROGRESS TRACKER)

> **Dự án**: Website Bán Tour Du Lịch (Kiến trúc Microservices - Spring Boot + React)  
> **Cập nhật lần cuối**: 20/09/2026  
> **Trạng thái tổng thể**: `Đang thực hiện Phase 2` — Backend Core Services  
> **Tuần hiện tại**: Tuần 3/14 (Bắt đầu Phase 1 → đã xong User Service, chuẩn bị làm Tour Service)  
> **Tài liệu tham chiếu**: [implementation_plan.md](./implementation_plan.md) | [note.txt](./note.txt)

---

## 🧭 Tổng Quan Tiến Độ

| Module / Service | Port | Tiến độ | Trạng thái | Ghi chú |
|:---|:---:|:---:|:---:|:---|
| **Database Schemas** | `5432` | **100%** | ✅ Xong | 3 DB, full schema, seed admin |
| **Parent POM & Config** | `-` | **100%** | ✅ Xong | Java 17, Spring Boot 3.3.3, Maven wrapper |
| **API Gateway** | `8080` | **80%** | ✅ Cấu hình xong | Route 3 services + CORS. Chưa test chạy thực tế |
| **User Service** | `8081` | **95%** | ✅ Xong Core | 7 REST API + JWT Auth + Security. Chưa test chạy |
| **Tour Service** | `8082` | **5%** | 🔴 Chưa code | Chỉ có `Application.java` rỗng + `application.yml` |
| **Booking Service** | `8083` | **5%** | 🔴 Chưa code | Chỉ có `Application.java` rỗng + `application.yml` |
| **Frontend (React + Vite)**| `5173` | **5%** | 🔴 Template mặc định | `main.ts` vẫn là template Vite gốc |
| **Seed Data & Polish** | `-` | **0%** | ⚪ Chưa làm | Phase cuối cùng |

---

## 🎯 VIỆC CẦN LÀM TIẾP THEO (NEXT UP)

> Mở IDE lên → Nhìn vào đây → Bắt tay làm ngay.

1. 👉 **Triển khai `tour-service`** *(ưu tiên cao nhất)*:
   - [ ] Bổ sung `spring-boot-starter-security` vào `pom.xml`
   - [ ] Viết Entity: `Destination`, `Tour`, `TourImage`, `TourSchedule`, `Review`
   - [ ] Viết Repository & DTO tương ứng
   - [ ] Cấu hình JWT Security (JwtUtil, Filter, SecurityConfig) — copy từ user-service, chỉ verify không cần tạo token
   - [ ] Viết Service & Controller cho CRUD Tour, Điểm đến, Review
   - [ ] Viết tính năng Tìm kiếm & Lọc Tour
2. 👉 **Triển khai `booking-service`**:
   - [ ] Bổ sung `spring-boot-starter-security` vào `pom.xml`
   - [ ] Cấu hình JWT Security
   - [ ] Entity `Booking`, Repository, Service, Controller
   - [ ] API: Đặt tour (kiểm tra slot trống), Hủy, Lịch sử, Duyệt (Admin), Thống kê + Thống kê theo tháng

---

## ⚠️ VẤN ĐỀ ĐÃ BIẾT / RỦI RO (BLOCKERS)

| # | Vấn đề | Mức độ | Cần hành động |
|---|---|---|---|
| 1 | **Chưa test chạy bất kỳ service nào** — User Service + Gateway chưa build & run thực tế | 🟡 Trung bình | Cần cài PostgreSQL, tạo DB, chạy `mvn spring-boot:run` xác nhận |
| 2 | **Frontend `package.json` thiếu `react` + `react-dom`** — sẽ không build được | 🔴 Cao | Cần `npm install react react-dom` khi bắt đầu làm frontend |
| 3 | **Frontend `main.ts` vẫn là template Vite mặc định** (counter demo), chưa phải React app | 🟡 Trung bình | Viết lại `main.jsx` + `App.jsx` khi bắt đầu Phase Frontend |
| 4 | **`tour-service` và `booking-service` thiếu `spring-boot-starter-security`** trong POM | 🔴 Cao | Phải bổ sung trước khi viết SecurityConfig cho 2 service này |
| 5 | **JWT secret cứng trong `application.yml`** | 🟢 Thấp | Dọn dẹp khi polish (Phase 4) |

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
