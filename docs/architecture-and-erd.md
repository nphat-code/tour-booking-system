# Sơ Đồ Kiến Trúc & Cơ Sở Dữ Liệu — VietWander

> Tài liệu này chứa 3 sơ đồ chuẩn (Mermaid) để đưa trực tiếp vào **Slide thuyết trình** và **Báo cáo đồ án cuối kỳ** (Chương 2: Thiết kế). Bạn có thể mở chế độ Preview trong IDE hoặc dán mã Mermaid vào [mermaid.live](https://mermaid.live) để xuất ảnh PNG/SVG độ phân giải cao.

---

## Hình 1: Sơ đồ Kiến trúc Hệ thống Microservices (dùng cho Slide & Báo cáo)

```mermaid
flowchart TB
    subgraph Users["3 Nhóm Người Dùng"]
        G["Guest - Khách vãng lai"]
        M["Member - Thành viên"]
        A["Admin - Quản trị viên"]
    end

    subgraph Client["Frontend Layer"]
        FE["React 19 + Vite SPA :5173\nTailwind CSS · Recharts · Axios JWT"]
    end

    subgraph Gateway["Entry Point & Service Discovery"]
        GW["API Gateway :8080\nSpring Cloud Gateway\nRoute lb:// · Global CORS · Forward JWT"]
        EU["Discovery Server :8761\nSpring Cloud Netflix Eureka\nService Registry & Health"]
    end

    subgraph Services["Backend Microservices - Spring Boot 3.3.3 & Java 17"]
        US["User Service :8081\nAuth · BCrypt · JWT · Swagger · Actuator"]
        TS["Tour Service :8082\nCRUD · Filter · Review · Upload · Redis Cache"]
        BS["Booking Service :8083\nĐặt/Hủy · OpenFeign · Resilience4j · Stats"]
        NS["Notification Service :8084\nRabbitMQ Consumer · Thông báo Member"]
    end

    subgraph Infra["Docker Compose Infrastructure"]
        RD[("Redis :6379\nCache Tour & Điểm đến")]
        MQ["RabbitMQ :5672 / :15672\ntourapp.exchange · Event Bus"]
        ZK["Zipkin :9411\nDistributed Tracing"]
    end

    subgraph Storage["Database-per-Service - PostgreSQL 18 :5432 & File Storage"]
        DB1[("user_db\nusers")]
        DB2[("tour_db\n5 bảng + /uploads")]
        DB3[("booking_db\nbookings")]
        DB4[("notification_db\nnotifications")]
    end

    G --> FE
    M --> FE
    A --> FE

    FE -->|"HTTP REST + Authorization: Bearer JWT"| GW

    GW -.->|"Fetch Registry"| EU
    US -.->|"Register"| EU
    TS -.->|"Register"| EU
    BS -.->|"Register"| EU
    NS -.->|"Register"| EU

    GW -->|"lb://user-service"| US
    GW -->|"lb://tour-service"| TS
    GW -->|"lb://booking-service"| BS
    GW -->|"lb://notification-service"| NS

    BS -.->|"OpenFeign + CircuitBreaker\nGET /api/tours/{id}"| TS
    BS -.->|"Publish booking.*"| MQ
    MQ -.->|"Consume queue"| NS
    TS -.->|"@Cacheable / @CacheEvict"| RD

    GW -.->|"Spans"| ZK
    BS -.->|"Spans"| ZK

    US --> DB1
    TS --> DB2
    BS --> DB3
    NS --> DB4
```

---

## Hình 2: Sơ đồ Cơ sở Dữ liệu (ERD — 3 Databases tách biệt)

```mermaid
erDiagram
    USERS {
        BIGSERIAL id PK
        VARCHAR email UK
        VARCHAR password
        VARCHAR full_name
        VARCHAR phone
        VARCHAR avatar_url
        VARCHAR role "GUEST | MEMBER | ADMIN"
        BOOLEAN is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    DESTINATIONS {
        BIGSERIAL id PK
        VARCHAR name
        TEXT description
        VARCHAR image_url
        TIMESTAMP created_at
    }

    TOURS {
        BIGSERIAL id PK
        VARCHAR title
        TEXT description
        BIGINT destination_id FK
        INT duration_days
        INT max_participants
        NUMERIC price_adult
        NUMERIC price_child
        VARCHAR thumbnail_url
        DATE start_date
        DATE end_date
        BOOLEAN is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    TOUR_IMAGES {
        BIGSERIAL id PK
        BIGINT tour_id FK
        VARCHAR image_url
        VARCHAR caption
        INT sort_order
    }

    TOUR_SCHEDULES {
        BIGSERIAL id PK
        BIGINT tour_id FK
        INT day_number
        VARCHAR title
        TEXT description
    }

    REVIEWS {
        BIGSERIAL id PK
        BIGINT tour_id FK
        BIGINT user_id "Logical ref -> user_db.users"
        VARCHAR reviewer_name "Snapshot from JWT"
        INT rating "1..5"
        TEXT comment
        TIMESTAMP created_at
    }

    BOOKINGS {
        BIGSERIAL id PK
        VARCHAR booking_code UK "BK-YYYYMMDD-NNN"
        BIGINT user_id "Logical ref -> user_db.users"
        BIGINT tour_id "Logical ref -> tour_db.tours"
        VARCHAR tour_title "Snapshot from tour-service"
        DATE tour_start_date "Snapshot"
        VARCHAR tour_thumbnail_url "Snapshot"
        INT num_adults
        INT num_children
        NUMERIC total_price
        VARCHAR contact_name
        VARCHAR contact_phone
        VARCHAR contact_email
        TEXT special_request
        VARCHAR status "PENDING | CONFIRMED | CANCELLED | COMPLETED"
        VARCHAR payment_method "CASH | BANK_TRANSFER | MOMO"
        VARCHAR payment_status "UNPAID | PAID | REFUNDED"
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    NOTIFICATIONS {
        BIGSERIAL id PK
        BIGINT user_id "Logical ref -> user_db.users"
        VARCHAR title
        TEXT message
        VARCHAR type "BOOKING_CREATED | BOOKING_UPDATED"
        VARCHAR booking_code
        BOOLEAN is_read
        TIMESTAMP created_at
    }

    DESTINATIONS ||--o{ TOURS : "has"
    TOURS ||--o{ TOUR_IMAGES : "has"
    TOURS ||--o{ TOUR_SCHEDULES : "has"
    TOURS ||--o{ REVIEWS : "receives"
    USERS ||..o{ REVIEWS : "writes (cross-DB user_id)"
    USERS ||..o{ BOOKINGS : "places (cross-DB user_id)"
    USERS ||..o{ NOTIFICATIONS : "receives (cross-DB user_id)"
    TOURS ||..o{ BOOKINGS : "booked in (cross-DB tour_id)"
```

> **Ghi chú kỹ thuật (rất ăn điểm khi vấn đáp):**
> - Trong kiến trúc **Database-per-Service**, không tạo Foreign Key vật lý xuyên database giữa `user_db`, `tour_db` và `booking_db`.
> - Thay vào đó dùng **khóa tham chiếu logic** (`user_id`, `tour_id`) kết hợp **Snapshot Pattern** (`reviewer_name` lấy từ JWT; `tour_title`, `tour_start_date`, `tour_thumbnail_url` lấy từ `tour-service` tại thời điểm đặt) để vừa đảm bảo độc lập dịch vụ, vừa tránh N+1 HTTP calls khi hiển thị lịch sử đơn.

---

## Hình 3: Luồng xử lý chức năng Đặt Tour (Sequence Diagram — chuẩn bị cho câu hỏi vấn đáp)

```mermaid
sequenceDiagram
    actor Member as Member (Trình duyệt)
    participant FE as React Frontend :5173
    participant GW as API Gateway :8080
    participant BS as Booking Service :8083
    participant TS as Tour Service :8082
    participant BDB as booking_db (PostgreSQL)

    Member->>FE: Điền số khách, liên hệ, thanh toán & bấm Đặt tour
    FE->>GW: POST /api/bookings + Authorization: Bearer JWT
    GW->>BS: Forward request (/api/bookings/**)
    BS->>BS: JwtAuthenticationFilter xác thực chữ ký & hạn JWT, trích userId & role
    BS->>TS: RestTemplate GET http://localhost:8082/api/tours/{tourId}
    TS-->>BS: Trả thông tin Tour (giá người lớn/trẻ em, maxParticipants, isActive)
    BS->>BDB: SUM(num_adults + num_children) của các đơn chưa CANCELLED
    BDB-->>BS: Trả bookedSeats hiện tại
    alt Vượt quá chỗ trống (requested > max - booked)
        BS-->>GW: HTTP 409 Conflict ("Tour chỉ còn X chỗ trống")
        GW-->>FE: JSON lỗi chuẩn từ GlobalExceptionHandler
        FE-->>Member: Hiển thị Toast cảnh báo hết chỗ
    else Còn đủ chỗ trống
        BS->>BS: Tính totalPrice, sinh mã BK-YYYYMMDD-NNN, lưu snapshot Tour
        BS->>BDB: INSERT INTO bookings (status=PENDING, payment_status=UNPAID)
        BDB-->>BS: Trả bản ghi Booking đã lưu
        BS-->>GW: HTTP 201 Created + BookingResponse
        GW-->>FE: JSON đơn đặt tour thành công
        FE-->>Member: Điều hướng sang Phiếu xác nhận đặt tour (/my-bookings/{id})
    end
```

