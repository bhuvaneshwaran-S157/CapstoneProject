CREATE DATABASE IF NOT EXISTS pmis_db;
USE pmis_db;

DROP TABLE IF EXISTS system_logs;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS student_courses;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS internships;
DROP TABLE IF EXISTS companies;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS admin_users;

CREATE TABLE students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    skills JSON,
    career_goals VARCHAR(300),
    location_preference VARCHAR(100),
    gender ENUM('Male','Female','Other'),
    college_tier ENUM('Tier1','Tier2','Tier3'),
    background VARCHAR(100),
    preferred_company_size ENUM('Startup','MNC','Any'),
    cgpa DECIMAL(4,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE companies (
    company_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    industry VARCHAR(100),
    size ENUM('Startup','MNC'),
    location VARCHAR(100),
    description TEXT,
    is_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE internships (
    internship_id INT AUTO_INCREMENT PRIMARY KEY,
    company_id INT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    required_skills JSON,
    location VARCHAR(100),
    sector VARCHAR(100),
    deadline DATE,
    seats INT DEFAULT 1,
    stipend INT,
    duration_weeks INT,
    company_size ENUM('Startup','MNC'),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
);

CREATE TABLE applications (
    application_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    internship_id INT,
    match_score DECIMAL(5,2),
    status ENUM('Applied','Shortlisted','Selected','Rejected') DEFAULT 'Applied',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_application (student_id, internship_id),
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (internship_id) REFERENCES internships(internship_id) ON DELETE CASCADE
);

CREATE TABLE courses (
    course_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    skill_tag VARCHAR(100),
    duration_hours INT,
    description TEXT
);

CREATE TABLE student_courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    course_id INT,
    completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP NULL,
    certificate_hash VARCHAR(255),
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE
);

CREATE TABLE notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    message TEXT NOT NULL,
    type ENUM('Success','Info','Warning') DEFAULT 'Info',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);

CREATE TABLE admin_users (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255)
);

CREATE TABLE system_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    action VARCHAR(200),
    actor_email VARCHAR(150),
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SEED DATA

INSERT INTO students (name, email, password_hash, skills, career_goals, location_preference, gender, college_tier, background, preferred_company_size, cgpa) VALUES
('Priya Sharma', 'priya.sharma@student.edu', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIq.Hs7UXO', '["Python", "Data Analysis", "Excel", "SQL"]', 'Product Manager in Tech', 'Bangalore', 'Female', 'Tier1', 'Computer Science', 'Any', 8.5),
('Rahul Verma', 'rahul.verma@student.edu', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIq.Hs7UXO', '["Java", "Spring Boot", "MySQL", "Agile"]', 'Technical Product Manager', 'Mumbai', 'Male', 'Tier1', 'Information Technology', 'MNC', 8.2),
('Ananya Reddy', 'ananya.reddy@student.edu', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIq.Hs7UXO', '["UI/UX", "Figma", "User Research", "Prototyping"]', 'Product Designer', 'Hyderabad', 'Female', 'Tier2', 'Design', 'Startup', 7.8),
('Arjun Patel', 'arjun.patel@student.edu', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIq.Hs7UXO', '["Machine Learning", "Python", "TensorFlow", "Data Science"]', 'AI Product Manager', 'Pune', 'Male', 'Tier1', 'Computer Science', 'Any', 9.0),
('Sneha Iyer', 'sneha.iyer@student.edu', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIq.Hs7UXO', '["Marketing", "Analytics", "SEO", "Content Strategy"]', 'Growth Product Manager', 'Chennai', 'Female', 'Tier2', 'Business Administration', 'Startup', 8.0);

INSERT INTO companies (name, email, password_hash, industry, size, location, description, is_approved) VALUES
('TechCorp India', 'hr@techcorp.in', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIq.Hs7UXO', 'Technology', 'MNC', 'Bangalore', 'Leading technology solutions provider', TRUE),
('StartupHub', 'contact@startuphub.in', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIq.Hs7UXO', 'E-commerce', 'Startup', 'Mumbai', 'Fast-growing e-commerce platform', TRUE),
('FinTech Solutions', 'careers@fintech.in', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIq.Hs7UXO', 'Finance', 'MNC', 'Pune', 'Digital banking and payments', FALSE);

INSERT INTO internships (company_id, title, description, required_skills, location, sector, deadline, seats, stipend, duration_weeks, company_size, is_active) VALUES
(1, 'Product Management Intern - AI/ML', 'Work on AI-powered products and features', '["Python", "Machine Learning", "Data Analysis"]', 'Bangalore', 'Technology', '2024-12-31', 3, 25000, 12, 'MNC', TRUE),
(1, 'Technical PM Intern', 'Collaborate with engineering teams on product roadmap', '["Java", "Agile", "SQL"]', 'Bangalore', 'Technology', '2024-12-31', 2, 22000, 10, 'MNC', TRUE),
(2, 'Growth PM Intern', 'Drive user acquisition and retention strategies', '["Marketing", "Analytics", "SEO"]', 'Mumbai', 'E-commerce', '2024-11-30', 2, 18000, 8, 'Startup', TRUE),
(2, 'Product Design Intern', 'Design user-centric product experiences', '["UI/UX", "Figma", "User Research"]', 'Remote', 'E-commerce', '2024-11-30', 1, 15000, 8, 'Startup', TRUE),
(1, 'Data Product Intern', 'Build data-driven product features', '["Python", "SQL", "Data Analysis", "Excel"]', 'Bangalore', 'Technology', '2024-12-15', 2, 24000, 12, 'MNC', TRUE),
(2, 'Associate Product Manager', 'End-to-end product ownership', '["Agile", "User Research", "Analytics"]', 'Mumbai', 'E-commerce', '2024-12-20', 1, 20000, 12, 'Startup', TRUE);

INSERT INTO courses (title, skill_tag, duration_hours, description) VALUES
('Product Management Fundamentals', 'Product Management', 20, 'Learn the basics of product management, roadmaps, and prioritization'),
('Data Analysis with Python', 'Data Analysis', 30, 'Master data analysis using Python, Pandas, and visualization libraries'),
('UI/UX Design Principles', 'UI/UX', 25, 'Understand user-centered design and prototyping with Figma'),
('Agile and Scrum Methodology', 'Agile', 15, 'Learn Agile frameworks and Scrum practices for product teams');

INSERT INTO admin_users (email, password_hash) VALUES
('admin@pmis.gov.in', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIq.Hs7UXO');

INSERT INTO system_logs (action, actor_email, details) VALUES
('System Initialized', 'system', 'Database schema created and seeded'),
('Admin Account Created', 'admin@pmis.gov.in', 'Default admin account created');
