const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");

/* =========================
   APP INITIALIZATION
========================= */
const app = express();

/* =========================
   MIDDLEWARE
========================= */
app.use(cors());
app.use(express.json());

/* 👉 SERVE FRONTEND FILES */
app.use(express.static(path.join(__dirname, "../frontend")));

/* =========================
   DATABASE CONNECTION
========================= */
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});


db.connect(err => {
  if (err) {
    console.log("❌ Database connection failed");
  } else {
    console.log("✅ Connected to MySQL");
  }
});

/* =========================
   AUTH LOGIN
========================= */
app.post("/login", (req, res) => {
  const { email, password, role } = req.body;

  db.query(
    "SELECT id, name FROM users WHERE email=? AND password=? AND role=?",
    [email, password, role],
    (err, result) => {
      if (result.length > 0) {
        res.json({
          status: "success",
          userId: result[0].id,
          name: result[0].name
        });
      } else {
        res.json({ status: "fail" });
      }
    }
  );
});


/* =========================
   ADMIN APIs
========================= */
app.post("/addBook", (req, res) => {
  const { title, author, copies } = req.body;

  db.query(
    "INSERT INTO books (title, author, total_copies, available_copies) VALUES (?,?,?,?)",
    [title, author, copies, copies],
    () => res.send("Book added successfully")
  );
});

app.get("/userCount", (req, res) => {
  db.query(
    "SELECT COUNT(*) AS count FROM users WHERE role='user'",
    (err, result) => res.send(String(result[0].count))
  );
});

app.get("/admin/borrowed", (req, res) => {
  db.query(
    `
    SELECT 
      b.id AS book_id,
      b.title AS book_name,
      u.id AS user_id,
      u.name AS user_name,
      bb.borrow_date,
      bb.due_date,
      IF(
        bb.actual_return_date IS NULL 
        AND CURDATE() > bb.due_date,
        DATEDIFF(CURDATE(), bb.due_date) * 10,
        0
      ) AS penalty
    FROM borrowed_books bb
    JOIN books b ON bb.book_id = b.id
    JOIN users u ON bb.user_id = u.id
    `,
    (err, result) => res.json(result)
  );
});

/* =========================
   USER APIs
========================= */
app.get("/admin/books", (req, res) => {
  db.query(
    "SELECT id, title, author, available_copies FROM books",
    (err, result) => {
      if (err) return res.json([]);
      res.json(result);
    }
  );
});


app.get("/user/books", (req, res) => {
  db.query(
    "SELECT id, title, author FROM books WHERE available_copies > 0",
    (err, result) => res.json(result)
  );
});

/* =========================
   GROUP CHAT
========================= */
app.post("/sendMessage", (req, res) => {
  const { sender, message } = req.body;

  db.query(
    "INSERT INTO chat_messages (sender, message) VALUES (?, ?)",
    [sender, message],
    () => res.send("Message sent")
  );
});

app.get("/getMessages", (req, res) => {
  db.query(
    "SELECT sender, message, time FROM chat_messages ORDER BY time ASC",
    (err, result) => res.json(result)
  );
});

/* =========================
   START SERVER
========================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

app.get("/user/borrowed/:userId", (req, res) => {
  const userId = req.params.userId;

  const sql = `
    SELECT 
      b.id AS book_id,
      b.title AS book_name,
      bb.borrow_date,
      bb.due_date,
      IF(
        bb.actual_return_date IS NULL 
        AND CURDATE() > bb.due_date,
        DATEDIFF(CURDATE(), bb.due_date) * 10,
        0
      ) AS penalty
    FROM borrowed_books bb
    JOIN books b ON bb.book_id = b.id
    WHERE bb.user_id = ?
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.error(err);
      return res.json([]);
    }
    res.json(result);
  });
});

app.post("/user/borrow", (req, res) => {
  const { userId, bookId } = req.body;

  // 1. Insert into borrowed_books
  const borrowSql = `
    INSERT INTO borrowed_books (user_id, book_id, borrow_date, due_date)
    VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY))
  `;

  // 2. Reduce available copies
  const updateBookSql = `
    UPDATE books
    SET available_copies = available_copies - 1
    WHERE id = ? AND available_copies > 0
  `;

  db.query(updateBookSql, [bookId], (err, result) => {
    if (result.affectedRows === 0) {
      return res.send("Book not available");
    }

    db.query(borrowSql, [userId, bookId], () => {
      res.send("Book borrowed successfully");
    });
  });
});

app.get("/admin/recent-borrowed", (req, res) => {
  const sql = `
    SELECT 
      u.name AS user_name,
      b.title AS book_name,
      bb.borrow_date
    FROM borrowed_books bb
    JOIN users u ON bb.user_id = u.id
    JOIN books b ON bb.book_id = b.id
    WHERE bb.actual_return_date IS NULL
    ORDER BY bb.borrow_date DESC
  `;

  db.query(sql, (err, result) => {
    if (err) return res.json([]);
    res.json(result);
  });
});

/* =========================
   REGISTER (ADMIN / USER)
========================= */
app.post("/register", (req, res) => {
  const { name, email, password, role } = req.body;

  // Check if email already exists
  db.query(
    "SELECT id FROM users WHERE email = ?",
    [email],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.send("Server error");
      }

      if (result.length > 0) {
        return res.send("Email already registered");
      }

      // Insert new user/admin
      db.query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [name, email, password, role],
        (err2) => {
          if (err2) {
            console.error(err2);
            return res.send("Registration failed");
          }
          res.send("Registered successfully");
        }
      );
    }
  );
});


/* =========================
   ADMIN ISSUE BOOK
========================= */
app.post("/admin/issue-book", (req, res) => {
  const { userId, bookId } = req.body;

  const updateBook = `
    UPDATE books
    SET available_copies = available_copies - 1
    WHERE id = ? AND available_copies > 0
  `;

  const insertBorrow = `
    INSERT INTO borrowed_books (user_id, book_id, borrow_date, due_date)
    VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY))
  `;

  db.query(updateBook, [bookId], (err, result) => {
    if (result.affectedRows === 0) {
      return res.send("Book not available");
    }

    db.query(insertBorrow, [userId, bookId], () => {
      res.send("Book issued successfully");
    });
  });
});
