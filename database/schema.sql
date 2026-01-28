/* =========================
   CREATE DATABASE
========================= */
CREATE DATABASE IF NOT EXISTS library_db;
USE library_db;

/* =========================
   USERS TABLE
========================= */
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  password VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL,
  UNIQUE(email, role)
);

/* =========================
   BOOKS TABLE
========================= */
CREATE TABLE books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  author VARCHAR(100),
  total_copies INT NOT NULL,
  available_copies INT NOT NULL
);

/* =========================
   BORROWED BOOKS TABLE
========================= */
CREATE TABLE borrowed_books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  borrow_date DATE NOT NULL,
  due_date DATE NOT NULL,
  actual_return_date DATE DEFAULT NULL,
  penalty INT DEFAULT 0,

  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (book_id) REFERENCES books(id)
);

/* =========================
   CHAT MESSAGES TABLE
========================= */
CREATE TABLE chat_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender VARCHAR(50),
  message TEXT,
  time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

/* =========================
   SAMPLE USERS
========================= */
INSERT INTO users (name, email, password, role) VALUES
('Admin', 'admin@library.com', 'admin123', 'admin'),
('Student One', 'user@library.com', 'user123', 'user');

/* =========================
   SAMPLE BOOKS
========================= */
INSERT INTO books (title, author, total_copies, available_copies) VALUES
('Database Management Systems', 'Ramakrishnan', 5, 5),
('Operating Systems', 'Galvin', 4, 4),
('Computer Networks', 'Tanenbaum', 3, 3);

/* =========================
   SAMPLE BORROWED DATA
========================= */
INSERT INTO borrowed_books
(user_id, book_id, borrow_date, due_date)
VALUES
(2, 1, '2025-01-01', '2025-01-10'),
(2, 2, '2025-01-05', '2025-01-15');

SELECT * FROM users;
SELECT * FROM books;
SELECT * FROM borrowed_books;
SELECT * FROM chat_messages;
UPDATE users
SET password = 'US12'
WHERE id = 2;

UPDATE users
SET password = 'AD12'
WHERE id = 1;

drop database library_db;