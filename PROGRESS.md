# 📊 BẢNG TIẾN ĐỘ DỰ ÁN (PROJECT PROGRESS TRACKER)

> **Dự án**: Website Bán Tour Du Lịch (Kiến trúc Microservices - Spring Boot + React)  
> **Cập nhật lần cuối**: 20/09/2026  
> **Trạng thái tổng thể**: `Đang thực hiện Phase 2` (Backend Core Services)  
> **Tài liệu tham chiếu**: [implementation_plan.md](file:///c:/Study/HK1Nam3/J2EE/Project/implementation_plan.md) | [note.txt](file:///c:/Study/HK1Nam3/J2EE/Project/note.txt)

---

## 🧭 Tổng Quan Tiến Độ (% Hoàn Thành)

| Module / Service | Cổng (Port) | Tiến độ | Trạng thái | Ghi chú |
|:---|:---:|:---:|:---:|:---|
| **Database Schemas** | `5432` | **100%** | ✅ Hoàn thành | Đã có `database/init.sql` (3 DB, schema, seed admin) |
| **Parent POM & Config** | `-` | **100%** | ✅ Hoàn thành | Quản lý dependency tập trung, Maven wrapper |
| **API Gateway** | `8080` | **85%** | ✅ Đã cấu hình | Route tới 3 services, cấu hình CORS (Cần test run) |
| **User Service** | `8081` | **95%** | ✅ Xong Core | Đủ 7 REST API, JWT Auth, Security, BCrypt |
| **Tour Service** | `8082` | **20%** | 🟡 Đang chờ code | Mới có khung Spring Boot & `application.yml` |
| **Booking Service** | `8083` | **20%** | ⚪ Chưa làm | Mới có khung Spring Boot & `application.yml` |
| **Frontend (React + Vite)**| `5173` | **15%** | ⚪ Khởi tạo | Mới có setup Vite, `axiosClient`, `AuthContext` |
| **Seed Data & Testing** | `-` | **10%** | ⚪ Chưa làm | Mới có seed admin account |

---

## 🎯 VIỆC CẦN LÀM TIẾP THEO (NEXT UP)

1. 👉 **Triển khai `tour-service`**:
   - [ ] Viết Entity: `Destination`, `Tour`, `TourImage`, `TourSchedule`, `Review`.
   - [ ] Viết Repository & DTO tương ứng.
   - [ ] Viết Service & Controller cho CRUD Tour và Điểm đến.
   - [ ] Viết tính năng Tìm kiếm & Lọc Tour (`keyword`, `price`, `destination`).
2. 👉 **Triển khai `booking-service`**:
   - [ ] Entity `Booking`, Repository, Service.
   - [ ] API Đặt tour, Hủy tour, Lịch sử đặt tour, Quản lý trạng thái đơn cho Admin.

---

## 📝 BẢNG CHECKLIST CHI TIẾT TỪNG MODULE

### 1. Database & Hạ Tầng
- [x] Tạo `database/init.sql` cho PostgreSQL.
- [x] Tạo schema `user_db`, bảng `users`.
- [x] Tạo schema `tour_db`, bảng `destinations`, `tours`, `tour_images`, `tour_schedules`, `reviews`.
- [x] Tạo schema `booking_db`, bảng `bookings`.
- [x] Cấu hình Multi-module root `pom.xml` (Java 17, Spring Boot 3.3.3, Spring Cloud).

### 2. API Gateway (`:8080`)
- [x] Khởi tạo Spring Cloud Gateway project.
- [x] Route `/api/users/**` ➔ `user-service` (:8081).
- [x] Route `/api/tours/**`, `/api/destinations/**` ➔ `tour-service` (:8082).
- [x] Route `/api/bookings/**` ➔ `booking-service` (:8083).
- [x] Cấu hình Global CORS cho frontend (`:5173`).
- [ ] Kiểm thử tích hợp Gateway thực tế khi các service chạy.

### 3. User Service (`:8081`)
- [x] Entity `User`, Enum `Role` (GUEST, MEMBER, ADMIN).
- [x] `UserRepository` (`findByEmail`, `existsByEmail`).
- [x] DTOs (`LoginRequest`, `RegisterRequest`, `UpdateProfileRequest`, `UserResponse`, `AuthResponse`).
- [x] Cấu hình bảo mật: `JwtUtil`, `JwtAuthenticationFilter`, `SecurityConfig` (BCrypt).
- [x] `POST /api/users/register` (Đăng ký tài khoản).
- [x] `POST /api/users/login` (Đăng nhập trả về JWT).
- [x] `GET /api/users/me` (Lấy thông tin cá nhân).
- [x] `PUT /api/users/me` (Cập nhật profile).
- [x] `GET /api/users` (Admin: danh sách tài khoản).
- [x] `PUT /api/users/{id}/status` (Admin: khóa/mở tài khoản).
- [x] `GET /api/users/{id}` (Admin: xem chi tiết 1 tài khoản).

### 4. Tour Service (`:8082`)
- [x] Khởi tạo project Spring Boot & cấu hình kết nối DB `tour_db`.
- [ ] Tạo Entities:
  - [ ] `Destination` (Điểm đến: Đà Nẵng, Phú Quốc,...)
  - [ ] `Tour` (Tiêu đề, mô tả, giá người lớn/trẻ em, ngày khởi hành,...)
  - [ ] `TourImage` (Album ảnh cho tour)
  - [ ] `TourSchedule` (Lịch trình ngày 1, ngày 2,...)
  - [ ] `Review` (Đánh giá rating 1-5 sao, bình luận)
- [ ] Tạo Repositories & DTOs cho các entity trên.
- [ ] Viết APIs công khai cho Khách (GUEST / PUBLIC):
  - [ ] `GET /api/destinations` (Danh sách điểm đến)
  - [ ] `GET /api/tours` (Danh sách tour có phân trang)
  - [ ] `GET /api/tours/{id}` (Chi tiết tour kèm lịch trình & ảnh)
  - [ ] `GET /api/tours/search` (Tìm kiếm & lọc theo giá, điểm đến, từ khóa)
  - [ ] `GET /api/tours/{id}/reviews` (Xem đánh giá của tour)
- [ ] Viết APIs cho Khách hàng (MEMBER):
  - [ ] `POST /api/tours/{id}/reviews` (Đánh giá tour)
- [ ] Viết APIs cho Quản trị viên (ADMIN):
  - [ ] `POST /api/destinations` (Thêm điểm đến)
  - [ ] `POST /api/tours` (Tạo tour mới)
  - [ ] `PUT /api/tours/{id}` (Sửa tour)
  - [ ] `DELETE /api/tours/{id}` (Xóa tour)

### 5. Booking Service (`:8083`)
- [x] Khởi tạo project Spring Boot & cấu hình kết nối DB `booking_db`.
- [ ] Tạo Entity `Booking`, Repositories & DTOs.
- [ ] Tích hợp gọi REST nội bộ sang `tour-service` để kiểm tra tour & tính tiền.
- [ ] Viết APIs cho Khách hàng (MEMBER):
  - [ ] `POST /api/bookings` (Đặt tour)
  - [ ] `GET /api/bookings/my` (Xem lịch sử đặt tour cá nhân)
  - [ ] `GET /api/bookings/my/{id}` (Chi tiết 1 đơn đặt)
  - [ ] `PUT /api/bookings/my/{id}/cancel` (Hủy đơn đặt tour)
- [ ] Viết APIs cho Quản trị viên (ADMIN):
  - [ ] `GET /api/bookings` (Xem toàn bộ danh sách đơn đặt)
  - [ ] `PUT /api/bookings/{id}/status` (Duyệt đơn / Cập nhật trạng thái)
  - [ ] `GET /api/bookings/stats` (Thống kê doanh thu)

### 6. Frontend (`frontend` - React + Vite)
- [x] Khởi tạo project Vite, cài đặt `axios`, `react-router-dom`, `lucide-react`.
- [x] Tạo `axiosClient.js` tự động gắn Bearer Token qua Gateway.
- [x] Tạo `AuthContext.jsx` lưu trữ trạng thái đăng nhập.
- [ ] Cấu hình Routing (`App.jsx` + React Router).
- [ ] Giao diện Nhóm 1: **GUEST** (Không đăng nhập - 3+ màn hình):
  - [ ] Trang chủ (`HomePage.jsx`)
  - [ ] Chi tiết tour (`TourDetailPage.jsx`)
  - [ ] Tìm kiếm / Lọc tour (`SearchPage.jsx`)
  - [ ] Đăng nhập & Đăng ký (`LoginPage.jsx`, `RegisterPage.jsx`)
- [ ] Giao diện Nhóm 2: **MEMBER** (Thành viên - 3+ màn hình):
  - [ ] Form đặt tour (`BookingPage.jsx`)
  - [ ] Quản lý lịch sử đặt tour (`MyBookingsPage.jsx` & `BookingDetailPage.jsx`)
  - [ ] Trang thông tin cá nhân (`ProfilePage.jsx`)
  - [ ] Đánh giá tour đã đi (`ReviewModal.jsx`)
- [ ] Giao diện Nhóm 3: **ADMIN** (Quản trị - 3+ màn hình):
  - [ ] Dashboard thống kê doanh thu & đơn đặt (`DashboardPage.jsx`)
  - [ ] Quản lý danh sách tour & thêm tour mới (`ManageToursPage.jsx`)
  - [ ] Quản lý đơn đặt tour & duyệt đơn (`ManageBookingsPage.jsx`)
  - [ ] Quản lý người dùng (`ManageUsersPage.jsx`)

---

## 📜 NHẬT KÝ THAY ĐỔI (CHANGELOG)

* **20/09/2026**:
  - Tạo file theo dõi tiến độ [PROGRESS.md](file:///c:/Study/HK1Nam3/J2EE/Project/PROGRESS.md) làm chuẩn thống nhất.
* **19/09/2026** *(Commit `91122b9`)*:
  - Khởi tạo Parent POM quản lý 4 modules Spring Boot.
  - Viết `database/init.sql` khởi tạo 3 cơ sở dữ liệu.
  - Cấu hình API Gateway routing và Global CORS.
  - Hoàn thành toàn bộ `user-service` (7 REST APIs, JWT Auth, Security).
  - Scaffold khung `tour-service` và `booking-service`.
  - Khởi tạo `frontend` React + Vite với `axiosClient` và `AuthContext`.
* **18/09/2026** *(Commit `462dda1`)*:
  - Lập kế hoạch chi tiết [implementation_plan.md](file:///c:/Study/HK1Nam3/J2EE/Project/implementation_plan.md).
