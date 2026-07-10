# Student Management System

Hệ thống Quản lý Sinh viên chạy với Node.js, Express.js, MySQL, Sequelize, JWT và bcrypt.

## Công nghệ

- Frontend: HTML, CSS, JavaScript, Bootstrap 5, EJS
- Backend: Node.js + Express.js
- Database: MySQL
- ORM: Sequelize
- Authentication: JWT
- Hash mật khẩu: bcrypt
- Kiến trúc: MVC + REST API

## Cấu trúc dự án

```text
student-management-system/
├─ backend/
│  ├─ controllers/
│  ├─ models/
│  ├─ routes/
│  ├─ middleware/
│  ├─ config/
│  ├─ uploads/
│  └─ server.js
├─ frontend/
│  ├─ css/
│  ├─ js/
│  ├─ pages/
│  └─ images/
├─ database/
│  └─ student_management.sql
├─ .env.example
├─ package.json
└─ README.md
```

## Cài đặt

### 1. Cài Node.js

Tải và cài Node.js bản LTS từ https://nodejs.org

### 2. Cài MySQL

Tạo sẵn một database MySQL, ví dụ:

```sql
CREATE DATABASE student_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Cài thư viện

```bash
npm install
```

### 4. Import file SQL

Import file:

```text
database/student_management.sql
```

### 5. Cấu hình `.env`

Copy `.env.example` thành `.env` và chỉnh thông tin MySQL cho phù hợp.

### 6. Chạy ứng dụng

```bash
npm start
```

### 7. Truy cập

Mở trình duyệt:

```text
http://localhost:3000
```

## Tài khoản mẫu

Sau khi import SQL, bạn có thể dùng:

- Admin
  - Email: `admin@school.com`
  - Mật khẩu: `Admin@123`
- User
  - Email: `user@school.com`
  - Mật khẩu: `User@123`

## Chức năng chính

- Đăng ký / đăng nhập bằng JWT
- Ghi nhớ đăng nhập
- Dashboard thống kê với biểu đồ
- CRUD sinh viên, khoa, lớp
- Upload avatar
- Đổi thông tin cá nhân và mật khẩu
- Phân quyền admin/user
- REST API JSON

## Ghi chú

- User chỉ xem danh sách sinh viên.
- Admin có toàn quyền quản lý hệ thống.
- Ảnh upload lưu trong `backend/uploads`.
