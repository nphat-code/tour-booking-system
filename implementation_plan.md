# Website Bán Tour Du Lịch — Kế Hoạch Triển Khai Chi Tiết

## Tổng Quan

| Mục | Chi tiết |
|-----|---------|
| **Đề tài** | Website Bán Tour Du Lịch |
| **Kiến trúc** | Microservice (Web App 3) |
| **Backend** | Java Spring Boot 3.x × 4 projects |
| **Frontend** | React + Vite × 1 project |
| **Database** | PostgreSQL 18 (shared server, mỗi service 1 database riêng) |
| **Team** | 1 người |
| **Mục tiêu** | Sản phẩm hoàn chỉnh, tối ưu, chuẩn kiến trúc Microservices cho báo cáo & demo cuối kỳ |

---

## Kiến Trúc Hệ Thống

```mermaid
graph TB
    subgraph Client
        FE["🖥️ React + Vite<br/>:5173"]
    end

    subgraph Gateway["API Gateway"]
        GW["🚪 Spring Cloud Gateway<br/>:8080<br/>Routing + CORS"]
    end

    subgraph Services["Microservices"]
        US["👤 User Service<br/>:8081<br/>Auth, Profile, Roles"]
        TS["🏖️ Tour Service<br/>:8082<br/>Tour CRUD, Search, Review"]
        BS["📋 Booking Service<br/>:8083<br/>Booking, Payment, Stats"]
    end

    subgraph Data["Databases (PostgreSQL)"]
        DB1[("user_db")]
        DB2[("tour_db")]
        DB3[("booking_db")]
    end

    FE -->|"HTTP"| GW
    GW -->|"/api/users/**"| US
    GW -->|"/api/tours/**, /api/destinations/**, /uploads/**"| TS
    GW -->|"/api/bookings/**"| BS
    BS -.->|"RestTemplate (giá & slot)"| TS
    US --> DB1
    TS --> DB2
    BS --> DB3
```

> [!NOTE]
> **Tại sao cần API Gateway?** Vì frontend chỉ gọi đến 1 địa chỉ duy nhất (`:8080`), Gateway tự route đến đúng service. Điều này cũng giải quyết vấn đề CORS và giúp quản lý JWT token tập trung.

---

## Database Schema

### 📦 Schema 1: `user_db` (User Service)

```sql
CREATE DATABASE user_db;
\c user_db;

CREATE TABLE users (
    id          BIGSERIAL PRIMARY KEY,
    email       VARCHAR(100) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    full_name   VARCHAR(100) NOT NULL,
    phone       VARCHAR(20),
    avatar_url  VARCHAR(500),
    role        VARCHAR(10) NOT NULL DEFAULT 'MEMBER'
                CHECK (role IN ('GUEST', 'MEMBER', 'ADMIN')),
    is_active   BOOLEAN DEFAULT TRUE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed admin account
INSERT INTO users (email, password, full_name, role)
VALUES ('admin@tourapp.com', '$2a$10$...hashedpassword...', 'Administrator', 'ADMIN');
```

---

### 📦 Schema 2: `tour_db` (Tour Service)

```sql
CREATE DATABASE tour_db;
\c tour_db;

-- Danh mục địa điểm
CREATE TABLE destinations (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,        -- 'Đà Nẵng', 'Phú Quốc'
    description TEXT,
    image_url   VARCHAR(500),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tour du lịch
CREATE TABLE tours (
    id              BIGSERIAL PRIMARY KEY,
    title           VARCHAR(200) NOT NULL,        -- 'Tour Đà Nẵng - Hội An 3N2Đ'
    description     TEXT,
    destination_id  BIGINT NOT NULL REFERENCES destinations(id),
    duration_days   INT NOT NULL,                 -- Số ngày
    max_participants INT NOT NULL,                -- Số người tối đa
    price_adult     NUMERIC(12,0) NOT NULL,       -- Giá người lớn (VNĐ)
    price_child     NUMERIC(12,0),                -- Giá trẻ em
    thumbnail_url   VARCHAR(500),
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Hình ảnh tour (nhiều ảnh cho 1 tour)
CREATE TABLE tour_images (
    id          BIGSERIAL PRIMARY KEY,
    tour_id     BIGINT NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
    image_url   VARCHAR(500) NOT NULL,
    caption     VARCHAR(200),
    sort_order  INT DEFAULT 0
);

-- Lịch trình tour (ngày 1, ngày 2, ...)
CREATE TABLE tour_schedules (
    id          BIGSERIAL PRIMARY KEY,
    tour_id     BIGINT NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
    day_number  INT NOT NULL,                     -- Ngày thứ mấy
    title       VARCHAR(200),                     -- 'Khám phá Bà Nà Hills'
    description TEXT
);

-- Đánh giá tour
CREATE TABLE reviews (
    id            BIGSERIAL PRIMARY KEY,
    tour_id       BIGINT NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
    user_id       BIGINT NOT NULL,                -- ID từ User Service (lấy từ JWT)
    reviewer_name VARCHAR(100) NOT NULL,          -- Snapshot tên người đánh giá (từ JWT)
    rating        INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment       TEXT,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 📦 Schema 3: `booking_db` (Booking Service)

```sql
CREATE DATABASE booking_db;
\c booking_db;

CREATE TABLE bookings (
    id                 BIGSERIAL PRIMARY KEY,
    booking_code       VARCHAR(20) NOT NULL UNIQUE,  -- 'BK-20261206-001'
    user_id            BIGINT NOT NULL,              -- ID từ User Service (lấy từ JWT)
    tour_id            BIGINT NOT NULL,              -- ID từ Tour Service
    tour_title         VARCHAR(200) NOT NULL,        -- Snapshot tên tour (lấy từ Tour Service)
    tour_start_date    DATE,                         -- Snapshot ngày khởi hành
    tour_thumbnail_url VARCHAR(500),                 -- Snapshot ảnh đại diện tour
    num_adults         INT NOT NULL DEFAULT 1,
    num_children       INT DEFAULT 0,
    total_price        NUMERIC(15,0) NOT NULL,
    contact_name       VARCHAR(100) NOT NULL,
    contact_phone      VARCHAR(20) NOT NULL,
    contact_email      VARCHAR(100),
    special_request    TEXT,
    status             VARCHAR(15) NOT NULL DEFAULT 'PENDING'
                       CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED')),
    payment_method     VARCHAR(15) NOT NULL DEFAULT 'CASH'
                       CHECK (payment_method IN ('CASH', 'BANK_TRANSFER', 'MOMO')),
    payment_status     VARCHAR(10) NOT NULL DEFAULT 'UNPAID'
                       CHECK (payment_status IN ('UNPAID', 'PAID', 'REFUNDED')),
    created_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## API Endpoints

### 🔐 User Service (`:8081`)

| Method | Endpoint | Role | Mô tả |
|--------|----------|------|--------|
| POST | `/api/users/register` | PUBLIC | Đăng ký tài khoản |
| POST | `/api/users/login` | PUBLIC | Đăng nhập → trả JWT token |
| GET | `/api/users/me` | MEMBER+ | Lấy thông tin cá nhân |
| PUT | `/api/users/me` | MEMBER+ | Cập nhật profile |
| GET | `/api/users` | ADMIN | Danh sách tất cả users |
| PUT | `/api/users/{id}/status` | ADMIN | Khóa/mở khóa tài khoản |
| GET | `/api/users/{id}` | ADMIN | Xem chi tiết 1 user |

### 🏖️ Tour Service (`:8082`)

| Method | Endpoint | Role | Mô tả |
|--------|----------|------|--------|
| GET | `/api/tours` | PUBLIC | Danh sách tour (phân trang, lọc keyword/destination/giá/sắp xếp, kèm averageRating) |
| GET | `/api/tours/{id}` | PUBLIC | Chi tiết 1 tour (kèm ảnh, lịch trình từng ngày, đánh giá) |
| GET | `/api/tours/search?keyword=&dest=&minPrice=&maxPrice=` | PUBLIC | Tìm kiếm & lọc tour nâng cao |
| POST | `/api/tours` | ADMIN | Tạo tour mới (kèm danh sách ảnh & lịch trình) |
| PUT | `/api/tours/{id}` | ADMIN | Cập nhật tour (kèm ảnh, lịch trình, trạng thái active) |
| DELETE | `/api/tours/{id}` | ADMIN | Xóa / vô hiệu hóa tour |
| POST | `/api/tours/upload` | ADMIN | Upload ảnh thực tế (trả URL `/uploads/...`, hỗ trợ song song dán URL ảnh) |
| GET | `/api/destinations` | PUBLIC | Danh sách điểm đến |
| GET | `/api/destinations/{id}` | PUBLIC | Chi tiết điểm đến |
| POST | `/api/destinations` | ADMIN | Thêm điểm đến mới |
| PUT | `/api/destinations/{id}` | ADMIN | Cập nhật điểm đến |
| DELETE | `/api/destinations/{id}` | ADMIN | Xóa điểm đến |
| GET | `/api/tours/{id}/reviews` | PUBLIC | Xem danh sách đánh giá tour |
| POST | `/api/tours/{id}/reviews` | MEMBER | Viết đánh giá (rating 1-5 + comment, tự gắn `reviewer_name` từ JWT) |

### 📋 Booking Service (`:8083`)

| Method | Endpoint | Role | Mô tả |
|--------|----------|------|--------|
| POST | `/api/bookings` | MEMBER | Đặt tour mới (gọi `tour-service` lấy giá, kiểm tra chỗ trống, tính `total_price`, lưu snapshot) |
| GET | `/api/bookings/my` | MEMBER | Lịch sử booking của tôi |
| GET | `/api/bookings/my/{id}` | MEMBER | Chi tiết 1 booking của tôi (có kiểm tra quyền sở hữu IDOR) |
| PUT | `/api/bookings/my/{id}/cancel` | MEMBER | Hủy booking của tôi (chỉ khi `PENDING`/`CONFIRMED`) |
| GET | `/api/bookings/tour/{tourId}/booked-seats` | PUBLIC | Tổng số chỗ đã đặt (chưa hủy) của 1 tour để hiển thị chỗ trống |
| GET | `/api/bookings` | ADMIN | Tất cả bookings (hỗ trợ lọc theo status/paymentStatus) |
| PUT | `/api/bookings/{id}/status` | ADMIN | Duyệt/Hủy/Hoàn thành booking & cập nhật `paymentStatus` (`UNPAID`/`PAID`/`REFUNDED`) |
| GET | `/api/bookings/stats` | ADMIN | Thống kê tổng quan (doanh thu, tổng đơn theo trạng thái, top tour) |
| GET | `/api/bookings/stats/monthly` | ADMIN | Doanh thu & số đơn theo 12 tháng |

> [!TIP]
> **Chuẩn hóa kỹ thuật chung cho cả 3 Backend Services:**
> - **GlobalExceptionHandler (`@RestControllerAdvice`)**: Mọi lỗi validation (`400`), không tìm thấy (`404`), xung đột/hết chỗ (`409`), không đủ quyền (`403`) đều trả JSON thống nhất `{ timestamp, status, error, message, fieldErrors }`.
> - **JWT Claims mở rộng**: `user-service` đính kèm `userId`, `email`, `role`, `fullName` trong JWT để `tour-service` và `booking-service` xác thực độc lập (verify-only) mà không cần gọi ngược `user-service`.
> - **Maven Compiler `-parameters`**: Đã bật ở root `pom.xml` để Spring Boot 3.3 resolve `@PathVariable` & `@RequestParam` ổn định trên mọi module.

---

## 3 Nhóm Người Dùng & Màn Hình

### 👤 GUEST (Không đăng nhập) — 3 màn hình

```mermaid
graph LR
    A["🏠 Trang chủ<br/>Tour nổi bật + Tìm kiếm"] --> B["📖 Chi tiết tour<br/>Lịch trình + Giá + Đánh giá"]
    A --> C["🔐 Đăng ký / Đăng nhập"]
    A --> D["🔍 Trang tìm kiếm<br/>Lọc theo giá, địa điểm, ngày"]
```

### 👥 MEMBER (Thành viên) — 3+ màn hình

```mermaid
graph LR
    A["📝 Đặt tour<br/>Form đặt + Thanh toán"] --> B["📋 Lịch sử đặt tour<br/>Danh sách booking"]
    B --> C["📄 Chi tiết booking<br/>Trạng thái + Hủy"]
    A --> D["⭐ Đánh giá tour<br/>Rating + Comment"]
    A --> E["👤 Trang cá nhân<br/>Chỉnh sửa profile"]
```

### 🛡️ ADMIN (Quản trị) — 3+ màn hình

```mermaid
graph LR
    A["📊 Dashboard<br/>Thống kê tổng quan"] --> B["🏖️ Quản lý Tour<br/>CRUD + Upload ảnh"]
    A --> C["📋 Quản lý Booking<br/>Duyệt/Hủy đơn"]
    A --> D["👥 Quản lý Users<br/>Danh sách + Khóa TK"]
```

---

## Cấu Trúc Thư Mục Dự Án

```
c:\Study\HK1Nam3\J2EE\Project\
│
├── api-gateway/                          # Spring Cloud Gateway
│   ├── src/main/java/com/tourapp/gateway/
│   │   └── ApiGatewayApplication.java
│   ├── src/main/resources/
│   │   └── application.yml               # Route config
│   └── pom.xml
│
├── user-service/                          # Spring Boot
│   ├── src/main/java/com/tourapp/user/
│   │   ├── UserServiceApplication.java
│   │   ├── controller/
│   │   │   └── UserController.java
│   │   ├── service/
│   │   │   └── UserService.java
│   │   ├── repository/
│   │   │   └── UserRepository.java
│   │   ├── model/
│   │   │   └── User.java
│   │   ├── dto/
│   │   │   ├── LoginRequest.java
│   │   │   ├── RegisterRequest.java
│   │   │   └── UserResponse.java
│   │   └── security/
│   │       ├── JwtUtil.java
│   │       └── SecurityConfig.java
│   ├── src/main/resources/
│   │   └── application.yml
│   └── pom.xml
│
├── tour-service/                          # Spring Boot
│   ├── src/main/java/com/tourapp/tour/
│   │   ├── TourServiceApplication.java
│   │   ├── controller/
│   │   │   ├── TourController.java
│   │   │   ├── DestinationController.java
│   │   │   └── ReviewController.java
│   │   ├── service/
│   │   ├── repository/
│   │   ├── model/
│   │   │   ├── Tour.java
│   │   │   ├── Destination.java
│   │   │   ├── TourImage.java
│   │   │   ├── TourSchedule.java
│   │   │   └── Review.java
│   │   └── dto/
│   ├── src/main/resources/
│   │   └── application.yml
│   └── pom.xml
│
├── booking-service/                       # Spring Boot
│   ├── src/main/java/com/tourapp/booking/
│   │   ├── BookingServiceApplication.java
│   │   ├── controller/
│   │   │   └── BookingController.java
│   │   ├── service/
│   │   ├── repository/
│   │   ├── model/
│   │   │   └── Booking.java
│   │   └── dto/
│   ├── src/main/resources/
│   │   └── application.yml
│   └── pom.xml
│
└── frontend/                              # React + Vite
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx
    │   ├── api/
    │   │   └── axiosClient.js             # Axios config → :8080
    │   ├── context/
    │   │   └── AuthContext.jsx            # JWT state management
    │   ├── pages/
    │   │   ├── guest/
    │   │   │   ├── HomePage.jsx
    │   │   │   ├── TourDetailPage.jsx
    │   │   │   ├── SearchPage.jsx
    │   │   │   └── LoginPage.jsx
    │   │   ├── member/
    │   │   │   ├── BookingPage.jsx
    │   │   │   ├── MyBookingsPage.jsx
    │   │   │   ├── BookingDetailPage.jsx
    │   │   │   ├── ReviewPage.jsx
    │   │   │   └── ProfilePage.jsx
    │   │   └── admin/
    │   │       ├── DashboardPage.jsx
    │   │       ├── ManageToursPage.jsx
    │   │       ├── ManageBookingsPage.jsx
    │   │       └── ManageUsersPage.jsx
    │   ├── components/
    │   │   ├── layout/
    │   │   │   ├── Navbar.jsx
    │   │   │   ├── Footer.jsx
    │   │   │   └── AdminSidebar.jsx
    │   │   ├── tour/
    │   │   │   ├── TourCard.jsx
    │   │   │   └── TourFilter.jsx
    │   │   └── common/
    │   │       ├── ProtectedRoute.jsx
    │   │       ├── LoadingSpinner.jsx
    │   │       └── StarRating.jsx
    │   └── styles/
    │       └── index.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Tech Stack Chi Tiết

| Layer | Công nghệ | Lý do |
|-------|-----------|-------|
| **Frontend** | React 19 + Vite | Nhanh, nhẹ, hiện đại |
| **Routing** | React Router DOM v7 | SPA routing chuẩn + ProtectedRoute theo role |
| **HTTP Client** | Axios | JWT interceptor tự động, trỏ về Gateway `:8080` |
| **UI & Charts** | Tailwind CSS + `lucide-react` + Recharts | Dựng giao diện du lịch đẹp, responsive + biểu đồ doanh thu Admin |
| **Backend** | Spring Boot 3.3.3 (Java 17) | Chuẩn Java enterprise, đa module Maven |
| **ORM** | Spring Data JPA + Hibernate | Quản lý entity, phân trang, tìm kiếm Specification |
| **Security** | Spring Security + JWT (`jjwt`) + BCrypt | Stateless auth, phân quyền 3 roles, bảo vệ IDOR |
| **Gateway** | Spring Cloud Gateway 2023.0.3 | Route requests + CORS tập trung + route `/uploads/**` |
| **Database** | PostgreSQL 18 | 3 database độc lập (`user_db`, `tour_db`, `booking_db`) |
| **Build** | Maven Wrapper (`mvnw.cmd`) | Nhất quán môi trường build trên mọi máy |

---

## Timeline Chi Tiết (1 Người Làm, ~10 Tuần)

### Phase 1: Foundation (Tuần 3-5) — 3 tuần

| Ngày | Công việc | Chi tiết |
|------|-----------|---------|
| T3-W1 | Setup tất cả projects | Tạo 4 Spring Boot + 1 React project |
| T3-W1 | Database | Tạo 3 database schemas, seed data mẫu |
| T4-W1 | **User Service** | Entity, Repository, Service, Controller |
| T4-W2 | JWT Auth | JwtUtil, SecurityConfig, Login/Register |
| T5-W1 | **API Gateway** | Route config, CORS, forward JWT header |
| T5-W2 | Test Phase 1 | Postman test đăng ký, đăng nhập, token |

### Phase 2: Core Features (Tuần 6-8) — 3 tuần

| Ngày | Công việc | Chi tiết |
|------|-----------|---------|
| T6-W1 | **Tour Service** - Model | Entity: Tour, Destination, Image, Schedule |
| T6-W2 | **Tour Service** - CRUD | API: list, detail, create, update, delete |
| T7-W1 | **Tour Service** - Search | Tìm kiếm, lọc, phân trang |
| T7-W2 | **Booking Service** | Đặt tour, lịch sử, hủy, duyệt |
| T8-W1 | Review + Stats | Đánh giá tour + Dashboard thống kê |
| T8-W2 | Test Phase 2 | Postman test toàn bộ API |

### Phase 3: Frontend (Tuần 9-11) — 3 tuần

| Ngày | Công việc | Chi tiết |
|------|-----------|---------|
| T9-W1 | Setup React | Axios, Router, AuthContext, Layout |
| T9-W2 | Guest pages | Trang chủ, Chi tiết tour, Tìm kiếm |
| T10-W1 | Auth + Member | Login/Register, Đặt tour, Lịch sử |
| T10-W2 | Member pages | Chi tiết booking, Đánh giá, Profile |
| T11-W1 | Admin pages | Dashboard, Quản lý Tour, Booking, User |
| T11-W2 | Styling + Polish | Responsive, animations, UX |

### Phase 4: Finish (Tuần 12-14) — 3 tuần

| Ngày | Công việc | Chi tiết |
|------|-----------|---------|
| T12 | Seed data đẹp | 10-15 tour thật với hình ảnh |
| T12 | Bug fixing | Test end-to-end, fix lỗi |
| T13 | Demo prep | Chuẩn bị demo scenario |
| T14 | **NỘP BÀI + BÁO CÁO** | 🎉 |

---

## Thứ Tự Xây Dựng (Quan Trọng!)

> [!IMPORTANT]
> **Làm theo đúng thứ tự này để tránh bị stuck:**

```mermaid
graph TD
    A["1️⃣ Setup projects + Database schemas"] --> B["2️⃣ User Service + JWT Auth"]
    B --> C["3️⃣ API Gateway (route + forward JWT)"]
    C --> D["4️⃣ Tour Service (CRUD + Search)"]
    D --> E["5️⃣ Booking Service (CRUD + Stats)"]
    E --> F["6️⃣ Review (trong Tour Service)"]
    F --> G["7️⃣ Frontend: Layout + Guest pages"]
    G --> H["8️⃣ Frontend: Auth + Member pages"]
    H --> I["9️⃣ Frontend: Admin pages"]
    I --> J["🔟 Polish + Seed data + Demo"]
```

---

## Giao Tiếp Giữa Các Services

> [!NOTE]
> Khi Booking Service cần lấy thông tin tour (giá, tên), nó sẽ gọi REST API sang Tour Service. Đây là cách đơn giản nhất cho người mới.

```java
// Trong Booking Service - gọi sang Tour Service để lấy giá tour
@Service
public class BookingService {
    
    private final RestTemplate restTemplate;
    
    // Gọi Tour Service nội bộ (không qua Gateway)
    public TourResponse getTourInfo(Long tourId) {
        String url = "http://localhost:8082/api/tours/" + tourId;
        return restTemplate.getForObject(url, TourResponse.class);
    }
}
```

---

## Verification Plan

### Automated Tests
- Mỗi service có Postman collection test tất cả endpoints
- `mvn test` cho unit tests cơ bản

### Manual Verification
- **Luồng Guest**: Vào trang chủ → Xem tour → Tìm kiếm → Đăng ký
- **Luồng Member**: Đăng nhập → Đặt tour → Xem lịch sử → Hủy → Đánh giá
- **Luồng Admin**: Đăng nhập admin → Tạo tour → Duyệt booking → Xem thống kê
- Chạy đồng thời 4 Spring Boot services + 1 React dev server

---

## Bắt Đầu Từ Đâu?

Khi bạn approve plan này, tôi sẽ giúp bạn **từng bước một**:

1. ✅ Tạo tất cả Spring Boot projects (Maven, dependencies)
2. ✅ Tạo React + Vite project  
3. ✅ Setup database schemas
4. ✅ Code User Service + JWT
5. ✅ Và tiếp tục cho đến hoàn thiện...

> [!NOTE]
> **Lưu ý cho 1 người làm**: Plan này đã được thiết kế để 1 người có thể hoàn thành trong 10 tuần. Ưu tiên hoàn thành 3 service chính (User, Tour, Booking) + API Gateway + Frontend trước. **Notification Service sẽ được bổ sung sau khi xong các phần chính.**
