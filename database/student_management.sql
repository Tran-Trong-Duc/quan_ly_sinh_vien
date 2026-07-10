CREATE DATABASE IF NOT EXISTS student_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE student_management;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS classes;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  fullName VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'user') NOT NULL DEFAULT 'user',
  avatar VARCHAR(255) NOT NULL DEFAULT '/images/default-avatar.svg',
  phone VARCHAR(20) DEFAULT NULL,
  address VARCHAR(255) DEFAULT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE departments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL UNIQUE,
  description TEXT DEFAULT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE classes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  department_id INT UNSIGNED NOT NULL,
  academicYear VARCHAR(20) DEFAULT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_classes_department (department_id),
  CONSTRAINT fk_classes_department
    FOREIGN KEY (department_id) REFERENCES departments (id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE students (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_code VARCHAR(50) NOT NULL UNIQUE,
  fullName VARCHAR(150) NOT NULL,
  gender ENUM('male', 'female', 'other') NOT NULL DEFAULT 'male',
  date_of_birth DATE DEFAULT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20) DEFAULT NULL,
  address VARCHAR(255) DEFAULT NULL,
  avatar VARCHAR(255) NOT NULL DEFAULT '/images/default-avatar.svg',
  department_id INT UNSIGNED NOT NULL,
  class_id INT UNSIGNED NOT NULL,
  created_by INT UNSIGNED DEFAULT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_students_department (department_id),
  KEY idx_students_class (class_id),
  KEY idx_students_creator (created_by),
  CONSTRAINT fk_students_department
    FOREIGN KEY (department_id) REFERENCES departments (id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_students_class
    FOREIGN KEY (class_id) REFERENCES classes (id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_students_creator
    FOREIGN KEY (created_by) REFERENCES users (id)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO users (id, fullName, email, password, role, avatar, phone, address, createdAt, updatedAt) VALUES
(1, 'Admin System', 'admin@school.com', '$2a$10$CAUtiameOO0KLg1r1De8uOURRoJD49WeZaAJ9.hTk2GXnzUQs0i8y', 'admin', '/images/default-avatar.svg', '0900000001', 'Hà Nội', NOW(), NOW()),
(2, 'User Demo', 'user@school.com', '$2a$10$4M5Na8PvnX68bqi3vdq3be80Ql0hjNymdQyRnWLcZpI1O9OhKhR0i', 'user', '/images/default-avatar.svg', '0900000002', 'TP.HCM', NOW(), NOW());

INSERT INTO departments (id, code, name, description, createdAt, updatedAt) VALUES
(1, 'CNTT', 'Công nghệ thông tin', 'Quản lý các ngành công nghệ và phần mềm.', NOW(), NOW()),
(2, 'QTKD', 'Quản trị kinh doanh', 'Quản lý các chương trình kinh doanh và marketing.', NOW(), NOW()),
(3, 'NN', 'Ngoại ngữ', 'Quản lý các lớp ngôn ngữ và biên phiên dịch.', NOW(), NOW());

INSERT INTO classes (id, code, name, department_id, academicYear, createdAt, updatedAt) VALUES
(1, 'CNTT01', 'CNTT K18A', 1, '2024-2028', NOW(), NOW()),
(2, 'CNTT02', 'CNTT K18B', 1, '2024-2028', NOW(), NOW()),
(3, 'QTKD01', 'QTKD K18A', 2, '2024-2028', NOW(), NOW()),
(4, 'NN01', 'Ngoại ngữ K18A', 3, '2024-2028', NOW(), NOW());

INSERT INTO students (id, student_code, fullName, gender, date_of_birth, email, phone, address, avatar, department_id, class_id, created_by, createdAt, updatedAt) VALUES
(1, 'SV001', 'Nguyễn Văn An', 'male', '2004-05-12', 'an.nguyen@school.com', '0912345678', 'Hà Nội', '/images/default-avatar.svg', 1, 1, 1, NOW(), NOW()),
(2, 'SV002', 'Trần Thị Bình', 'female', '2004-08-21', 'binh.tran@school.com', '0912345679', 'Đà Nẵng', '/images/default-avatar.svg', 2, 3, 1, NOW(), NOW()),
(3, 'SV003', 'Lê Quốc Cường', 'male', '2003-12-01', 'cuong.le@school.com', '0912345680', 'Hải Phòng', '/images/default-avatar.svg', 1, 2, 1, NOW(), NOW()),
(4, 'SV004', 'Phạm Minh Đức', 'male', '2004-03-18', 'duc.pham@school.com', '0912345681', 'Cần Thơ', '/images/default-avatar.svg', 3, 4, 2, NOW(), NOW());
