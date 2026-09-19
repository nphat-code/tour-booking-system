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
| **Frontend (React + Vite)**| `5173` | **5%** | 🔴 Template mặc định | `main.ts` vẫn là template Vite gốc. Có `axiosClient` + `AuthContext` |
| **Seed Data & Testing** | `-` | **5%** | ⚪ Chưa làm | Chỉ có seed 1 admin account |

---

## 🎯 VIỆC CẦN LÀM TIẾP THEO (NEXT UP)

> Mở IDE lên → Nhìn vào đây → Bắt tay làm ngay.

1. 👉 **Triển khai `tour-service`** *(ưu tiên cao nhất)*:
   - [ ] Viết Entity: `Destination`, `Tour`, `TourImage`, `TourSchedule`, `Review`
   - [ ] Viết Repository & DTO tương ứng
   - [ ] Viết Service & Controller cho CRUD Tour và Điểm đến
   - [ ] Viết tính năng Tìm kiếm & Lọc Tour
2. 👉 **Triển khai `booking-service`**:
   - [ ] Entity `Booking`, Repository, Service, Controller
   - [ ] API Đặt tour, Hủy tour, Lịch sử, Duyệt đơn (Admin), Thống kê

---

## ⚠️ VẤN ĐỀ ĐÃ BIẾT / RỦI RO (BLOCKERS)

| # | Vấn đề | Mức độ | Cần hành động |
|---|---|---|---|
| 1 | **Chưa test chạy bất kỳ service nào** — User Service + Gateway chưa được build & run thực tế | 🟡 Trung bình | Cần cài PostgreSQL, tạo DB, chạy `mvn spring-boot:run` để xác nhận trước khi code tiếp |
| 2 | **Frontend dùng TypeScript template** nhưng `package.json` thiếu `react`, `react-dom` — chỉ có `axios`, `lucide-react`, `react-router-dom`. Sẽ không build được | 🔴 Cao | Cần `npm install react react-dom` và cấu hình lại `main.tsx` / `App.jsx` |
| 3 | **Frontend `main.ts` vẫn là template Vite mặc định** (counter demo), chưa phải React app | 🟡 Trung bình | Cần viết lại `main.jsx` + `App.jsx` với React Router khi bắt đầu Phase Frontend |
| 4 | **JWT secret cứng trong `application.yml`** của cả `user-service` và `tour-service` — tour-service chưa cần JWT nhưng đã khai báo | 🟢 Thấp | Dọn dẹp khi polish (Phase 4) |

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
- [x] Entity [`User.java`](./user-service/src/main/java/com/tourapp/user/model/User.java) + Enum [`Role.java`](./user-service/src/main/java/com/tourapp/user/model/Role.java) (GUEST, MEMBER, ADMIN)
- [x] [`UserRepository.java`](./user-service/src/main/java/com/tourapp/user/repository/UserRepository.java) (`findByEmail`, `existsByEmail`)
- [x] DTOs:
  - [x] [`LoginRequest.java`](./user-service/src/main/java/com/tourapp/user/dto/LoginRequest.java)
  - [x] [`RegisterRequest.java`](./user-service/src/main/java/com/tourapp/user/dto/RegisterRequest.java)
  - [x] [`UpdateProfileRequest.java`](./user-service/src/main/java/com/tourapp/user/dto/UpdateProfileRequest.java)
  - [x] [`UserResponse.java`](./user-service/src/main/java/com/tourapp/user/dto/UserResponse.java)
  - [x] [`AuthResponse.java`](./user-service/src/main/java/com/tourapp/user/dto/AuthResponse.java)
- [x] Security:
  - [x] [`JwtUtil.java`](./user-service/src/main/java/com/tourapp/user/security/JwtUtil.java) — sinh & verify JWT (24h)
  - [x] [`JwtAuthenticationFilter.java`](./user-service/src/main/java/com/tourapp/user/security/JwtAuthenticationFilter.java) — đọc Bearer token từ header
  - [x] [`SecurityConfig.java`](./user-service/src/main/java/com/tourapp/user/security/SecurityConfig.java) — BCrypt + phân quyền endpoint
- [x] [`UserService.java`](./user-service/src/main/java/com/tourapp/user/service/UserService.java) — business logic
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
- [ ] Tạo Entities:
  - [ ] `Destination` (Điểm đến: Đà Nẵng, Phú Quốc,...)
  - [ ] `Tour` (Tiêu đề, mô tả, giá người lớn/trẻ em, ngày khởi hành,...)
  - [ ] `TourImage` (Album ảnh cho tour)
  - [ ] `TourSchedule` (Lịch trình ngày 1, ngày 2,...)
  - [ ] `Review` (Đánh giá rating 1-5 sao, bình luận)
- [ ] Tạo Repositories & DTOs
- [ ] APIs PUBLIC:
  - [ ] `GET /api/destinations`
  - [ ] `GET /api/tours` (phân trang)
  - [ ] `GET /api/tours/{id}` (chi tiết + lịch trình + ảnh)
  - [ ] `GET /api/tours/search` (lọc: keyword, giá, điểm đến)
  - [ ] `GET /api/tours/{id}/reviews`
- [ ] APIs MEMBER:
  - [ ] `POST /api/tours/{id}/reviews`
- [ ] APIs ADMIN:
  - [ ] `POST /api/destinations`
  - [ ] `POST /api/tours`
  - [ ] `PUT /api/tours/{id}`
  - [ ] `DELETE /api/tours/{id}`

### 5. Booking Service (`:8083`) — 🔴 Chưa triển khai
- [x] Khởi tạo project [`BookingServiceApplication.java`](./booking-service/src/main/java/com/tourapp/booking/BookingServiceApplication.java) + [`application.yml`](./booking-service/src/main/resources/application.yml)
- [ ] Entity `Booking`, Repository & DTOs
- [ ] Gọi REST nội bộ sang `tour-service` để lấy giá tour
- [ ] APIs MEMBER:
  - [ ] `POST /api/bookings`
  - [ ] `GET /api/bookings/my`
  - [ ] `GET /api/bookings/my/{id}`
  - [ ] `PUT /api/bookings/my/{id}/cancel`
- [ ] APIs ADMIN:
  - [ ] `GET /api/bookings`
  - [ ] `PUT /api/bookings/{id}/status`
  - [ ] `GET /api/bookings/stats`

### 6. Frontend (React + Vite) — 🔴 Chưa triển khai
- [x] Khởi tạo Vite project, cài `axios`, `react-router-dom`, `lucide-react`
- [x] [`axiosClient.js`](./frontend/src/api/axiosClient.js) — tự gắn Bearer Token, trỏ về Gateway `:8080`
- [x] [`AuthContext.jsx`](./frontend/src/context/AuthContext.jsx) — `login()`, `register()`, `logout()`
- [ ] ⚠️ Cài `react` + `react-dom` (thiếu trong `package.json`)
- [ ] ⚠️ Viết lại `main.jsx` + `App.jsx` (hiện đang là template Vite mặc định)
- [ ] Cấu hình React Router
- [ ] **GUEST** (3+ màn hình):
  - [ ] `HomePage.jsx` — Tour nổi bật + Banner
  - [ ] `TourDetailPage.jsx` — Chi tiết + Lịch trình + Đánh giá
  - [ ] `SearchPage.jsx` — Tìm kiếm & Lọc
  - [ ] `LoginPage.jsx` + `RegisterPage.jsx`
- [ ] **MEMBER** (3+ màn hình):
  - [ ] `BookingPage.jsx` — Form đặt tour
  - [ ] `MyBookingsPage.jsx` + `BookingDetailPage.jsx`
  - [ ] `ProfilePage.jsx`
  - [ ] `ReviewModal.jsx`
- [ ] **ADMIN** (3+ màn hình):
  - [ ] `DashboardPage.jsx` — Thống kê doanh thu
  - [ ] `ManageToursPage.jsx` — CRUD Tour
  - [ ] `ManageBookingsPage.jsx` — Duyệt đơn
  - [ ] `ManageUsersPage.jsx` — Quản lý tài khoản

---

## 📜 NHẬT KÝ THAY ĐỔI (CHANGELOG)

* **20/09/2026**:
  - Tạo file [PROGRESS.md](./PROGRESS.md) theo dõi tiến độ tập trung
  - Cập nhật lại % tiến độ sát thực tế, thêm link source code, thêm mục Blockers
* **19/09/2026** *(Commit `91122b9`)*:
  - Khởi tạo Parent POM quản lý 4 modules Spring Boot
  - Viết `database/init.sql` khởi tạo 3 cơ sở dữ liệu
  - Cấu hình API Gateway routing và Global CORS
  - **Hoàn thành toàn bộ `user-service`**: 7 REST APIs, JWT Auth, Security, BCrypt
  - Scaffold khung `tour-service` và `booking-service` (chỉ Application + yml)
  - Khởi tạo `frontend` Vite với `axiosClient` và `AuthContext`
* **18/09/2026** *(Commit `462dda1`)*:
  - Lập kế hoạch chi tiết [implementation_plan.md](./implementation_plan.md)
