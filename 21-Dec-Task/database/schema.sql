CREATE DATABASE IF NOT EXISTS course_management_system;
USE course_management_system;

DROP TABLE IF EXISTS teaching_logs;
DROP TABLE IF EXISTS schedules;
DROP TABLE IF EXISTS modules;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS users;

-- Users: Admin, Course Coordinator, and Staff accounts
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NULL,
    designation VARCHAR(100) NULL,
    role ENUM('admin', 'coordinator', 'staff') NOT NULL DEFAULT 'staff',
    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Courses offered in the institute
CREATE TABLE courses (
    course_id INT AUTO_INCREMENT PRIMARY KEY,
    course_name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_planned_hours DECIMAL(8, 2) NOT NULL DEFAULT 0.00,
    status ENUM('upcoming', 'active', 'completed', 'cancelled') NOT NULL DEFAULT 'upcoming',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (end_date >= start_date),
    CHECK (total_planned_hours >= 0)
);

-- Modules belonging to each course
CREATE TABLE modules (
    module_id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    module_name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    planned_hours DECIMAL(8, 2) NOT NULL DEFAULT 0.00,
    status ENUM('pending', 'in_progress', 'completed') NOT NULL DEFAULT 'pending',
    CONSTRAINT fk_modules_course
        FOREIGN KEY (course_id) REFERENCES courses(course_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CHECK (planned_hours >= 0)
);

-- Scheduled sessions assigned to staff
CREATE TABLE schedules (
    schedule_id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    module_id INT NOT NULL,
    staff_id INT NOT NULL,
    schedule_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    session_type ENUM('lecture', 'lab', 'tutorial', 'exam', 'other') NOT NULL DEFAULT 'lecture',
    topic VARCHAR(255) NULL,
    status ENUM('scheduled', 'completed', 'cancelled', 'rescheduled') NOT NULL DEFAULT 'scheduled',
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_schedules_course
        FOREIGN KEY (course_id) REFERENCES courses(course_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_schedules_module
        FOREIGN KEY (module_id) REFERENCES modules(module_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_schedules_staff
        FOREIGN KEY (staff_id) REFERENCES users(user_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_schedules_creator
        FOREIGN KEY (created_by) REFERENCES users(user_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CHECK (end_time > start_time)
);

-- Daily teaching logs and admin verification
CREATE TABLE teaching_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    schedule_id INT NOT NULL UNIQUE,
    staff_id INT NOT NULL,
    topics_covered TEXT NOT NULL,
    actual_start_time TIME NOT NULL,
    actual_end_time TIME NOT NULL,
    hours_completed DECIMAL(5, 2) NOT NULL,
    attendance_count INT NULL,
    remarks TEXT NULL,
    status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    reviewed_by INT NULL,
    rejection_reason TEXT NULL,
    reviewed_at TIMESTAMP NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_logs_schedule
        FOREIGN KEY (schedule_id) REFERENCES schedules(schedule_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_logs_staff
        FOREIGN KEY (staff_id) REFERENCES users(user_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_logs_reviewer
        FOREIGN KEY (reviewed_by) REFERENCES users(user_id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,
    CHECK (actual_end_time > actual_start_time),
    CHECK (hours_completed >= 0),
    CHECK (attendance_count IS NULL OR attendance_count >= 0)
);

-- Indexes for schedule and log queries
CREATE INDEX idx_schedules_staff_date ON schedules (staff_id, schedule_date);
CREATE INDEX idx_schedules_course ON schedules (course_id);
CREATE INDEX idx_logs_status ON teaching_logs (status);
CREATE INDEX idx_logs_staff ON teaching_logs (staff_id);

-- Analytics views for reports
CREATE OR REPLACE VIEW vw_staff_workload AS
SELECT
    u.user_id,
    u.name AS staff_name,
    u.designation,
    COUNT(DISTINCT s.schedule_id) AS total_sessions_assigned,
    COUNT(tl.log_id) AS total_logs_submitted,
    COALESCE(SUM(CASE WHEN tl.status = 'approved' THEN tl.hours_completed ELSE 0 END), 0) AS approved_hours,
    COALESCE(SUM(CASE WHEN tl.status = 'pending' THEN tl.hours_completed ELSE 0 END), 0) AS pending_hours
FROM users u
LEFT JOIN schedules s ON u.user_id = s.staff_id
LEFT JOIN teaching_logs tl ON s.schedule_id = tl.schedule_id
WHERE u.role = 'staff'
GROUP BY u.user_id, u.name, u.designation;

CREATE OR REPLACE VIEW vw_course_progress AS
SELECT
    c.course_id,
    c.course_name,
    c.total_planned_hours,
    c.status AS course_status,
    COALESCE(SUM(CASE WHEN tl.status = 'approved' THEN tl.hours_completed ELSE 0 END), 0) AS completed_hours,
    ROUND(
        CASE
            WHEN c.total_planned_hours > 0 THEN
                (COALESCE(SUM(CASE WHEN tl.status = 'approved' THEN tl.hours_completed ELSE 0 END), 0) / c.total_planned_hours) * 100
            ELSE 0
        END, 2
    ) AS completion_percentage
FROM courses c
LEFT JOIN schedules s ON c.course_id = s.course_id
LEFT JOIN teaching_logs tl ON s.schedule_id = tl.schedule_id
GROUP BY c.course_id, c.course_name, c.total_planned_hours, c.status;

CREATE OR REPLACE VIEW vw_pending_logs AS
SELECT
    tl.log_id,
    s.schedule_date,
    c.course_name,
    m.module_name,
    u.name AS staff_name,
    tl.topics_covered,
    tl.hours_completed,
    tl.attendance_count,
    tl.remarks,
    tl.submitted_at
FROM teaching_logs tl
JOIN schedules s ON tl.schedule_id = s.schedule_id
JOIN courses c ON s.course_id = c.course_id
JOIN modules m ON s.module_id = m.module_id
JOIN users u ON tl.staff_id = u.user_id
WHERE tl.status = 'pending'
ORDER BY s.schedule_date DESC, tl.submitted_at DESC;

-- Sample seed data
INSERT INTO users (name, email, password, phone, designation, role, status) VALUES
('Admin User', 'admin@sunbeaminfo.com', '$2b$10$examplehashedpasswordadmin', '9876543210', 'System Administrator', 'admin', 'active'),
('Course Coordinator', 'coordinator@sunbeaminfo.com', '$2b$10$examplehashedpasswordcoord', '9876543211', 'Course Coordinator', 'coordinator', 'active'),
('Rohan Deshmukh', 'rohan@sunbeaminfo.com', '$2b$10$examplehashedpasswordstaff1', '9876543212', 'Senior Technical Trainer', 'staff', 'active'),
('Sneha Kulkarni', 'sneha@sunbeaminfo.com', '$2b$10$examplehashedpasswordstaff2', '9876543213', 'MERN Stack Trainer', 'staff', 'active');

INSERT INTO courses (course_name, description, start_date, end_date, total_planned_hours, status) VALUES
('PG-DAC Advanced Computing', 'Full-stack software development program', '2026-12-01', '2027-05-30', 480.00, 'active'),
('MERN Stack Internship', 'Web development with MongoDB, Express, React, Node.js', '2026-12-15', '2027-01-30', 120.00, 'active');

INSERT INTO modules (course_id, module_name, description, planned_hours, status) VALUES
(1, 'Core Java', 'OOP, Collections, Multithreading, JDBC', 120.00, 'in_progress'),
(1, 'Database Technologies', 'MySQL, Joins, Procedures, MongoDB', 80.00, 'in_progress'),
(2, 'Frontend Web & DOM', 'HTML5, CSS3, Bootstrap, JavaScript DOM', 40.00, 'in_progress'),
(2, 'Backend with Node & Express', 'REST APIs, JWT Auth, MySQL/Mongo Integration', 40.00, 'pending');

INSERT INTO schedules (course_id, module_id, staff_id, schedule_date, start_time, end_time, session_type, topic, status, created_by) VALUES
(2, 3, 4, '2026-12-21', '09:00:00', '12:00:00', 'lecture', 'JavaScript DOM Manipulation & Events', 'completed', 2),
(1, 2, 3, '2026-12-21', '14:00:00', '17:00:00', 'lab', 'MySQL Joins and Subqueries Lab', 'scheduled', 2);

INSERT INTO teaching_logs (schedule_id, staff_id, topics_covered, actual_start_time, actual_end_time, hours_completed, attendance_count, remarks, status, reviewed_by, reviewed_at) VALUES
(1, 4, 'Completed querySelector, event listeners, and form validation lab.', '09:05:00', '12:05:00', 3.00, 42, 'Students practiced live registration form.', 'approved', 1, NOW());
