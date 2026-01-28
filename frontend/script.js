/* =========================
   LOGIN FUNCTIONS
========================= */

function adminLogin() {
  fetch("http://localhost:5000/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: email.value,
      password: password.value,
      role: "admin"
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        localStorage.setItem("userId", data.userId);
        localStorage.setItem("role", "admin");
        location.href = "admin.html";
      } else {
        alert("Invalid admin credentials");
      }
    });
}

function userLogin() {
  fetch("http://localhost:5000/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: email.value,
      password: password.value,
      role: "user"
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        localStorage.setItem("userId", data.userId);
        localStorage.setItem("role", "user");
        location.href = "user.html";
      } else {
        alert("Invalid user credentials");
      }
    });
}

/* =========================
   LOGOUT
========================= */

function logout() {
  localStorage.clear();
  location.href = "index.html";
}

/* =========================
   ADMIN FUNCTIONS
========================= */

function showAddBook() {
  content.innerHTML = `
    <h3>Add Book</h3>
    <input id="title" placeholder="Book Title">
    <input id="author" placeholder="Author">
    <input id="copies" placeholder="Total Copies">
    <button onclick="addBook()">Add Book</button>
  `;
}

function addBook() {
  fetch("http://localhost:5000/addBook", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: title.value,
      author: author.value,
      copies: copies.value
    })
  })
    .then(res => res.text())
    .then(msg => alert(msg));
}

function loadUserCount() {
  fetch("http://localhost:5000/userCount")
    .then(res => res.text())
    .then(count => {
      content.innerHTML = `<h3>Total Users: ${count}</h3>`;
    });
}

function loadBorrowed() {
  fetch("http://localhost:5000/admin/borrowed")
    .then(res => res.json())
    .then(data => {
      let html = `
        <h3>Books Taken By Users</h3>
        <table>
          <tr>
            <th>Book ID</th>
            <th>Book Name</th>
            <th>User ID</th>
            <th>User Name</th>
            <th>Borrow Date</th>
            <th>Due Date</th>
            <th>Penalty</th>
          </tr>
      `;

      data.forEach(r => {
        html += `
          <tr>
            <td>${r.book_id}</td>
            <td>${r.book_name}</td>
            <td>${r.user_id}</td>
            <td>${r.user_name}</td>
            <td>${r.borrow_date}</td>
            <td>${r.due_date}</td>
            <td>₹${r.penalty}</td>
          </tr>
        `;
      });

      html += "</table>";
      content.innerHTML = html;
    });
}

/* =========================
   USER FUNCTIONS
========================= */

function loadAvailableBooks() {
  fetch("http://localhost:5000/user/books")
    .then(res => res.json())
    .then(data => {
      let html = `
        <h3>Available Books</h3>
        <table>
          <tr>
            <th>Book ID</th>
            <th>Title</th>
            <th>Author</th>
          </tr>
      `;

      data.forEach(b => {
        html += `
          <tr>
            <td>${b.id}</td>
            <td>${b.title}</td>
            <td>${b.author}</td>
          </tr>
        `;
      });

      html += "</table>";
      content.innerHTML = html;
    });
}

function loadMyBorrowedBooks() {
  const userId = localStorage.getItem("userId");

  fetch(`http://localhost:5000/user/borrowed/${userId}`)
    .then(res => res.json())
    .then(data => {
      if (data.length === 0) {
        content.innerHTML = "<h3>No books borrowed</h3>";
        return;
      }

      let html = `
        <h3>Books Taken By Me</h3>
        <table>
          <tr>
            <th>Book ID</th>
            <th>Book Name</th>
            <th>Borrow Date</th>
            <th>Due Date</th>
            <th>Penalty</th>
          </tr>
      `;

      data.forEach(b => {
        html += `
          <tr>
            <td>${b.book_id}</td>
            <td>${b.book_name}</td>
            <td>${b.borrow_date}</td>
            <td>${b.due_date}</td>
            <td>₹${b.penalty}</td>
          </tr>
        `;
      });

      html += "</table>";
      content.innerHTML = html;
    });
}


/* =========================
   GROUP CHAT
========================= */

function sendMessage() {
  if (username.value === "" || message.value === "") {
    alert("Please enter name and message");
    return;
  }

  fetch("http://localhost:5000/sendMessage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sender: username.value,
      message: message.value
    })
  })
    .then(() => {
      message.value = "";
      loadMessages();
    });
}

function loadMessages() {
  fetch("http://localhost:5000/getMessages")
    .then(res => res.json())
    .then(data => {
      chatBox.innerHTML = data
        .map(m => `<p><b>${m.sender}:</b> ${m.message}</p>`)
        .join("");
      chatBox.scrollTop = chatBox.scrollHeight;
    });
}

/* =========================
   AUTH GUARD (OPTIONAL)
========================= */

function checkAuth(role) {
  if (localStorage.getItem("role") !== role) {
    alert("Unauthorized access");
    logout();
  }
}

function loadAdminBooks() {
  fetch("http://localhost:5000/admin/books")
    .then(res => res.json())
    .then(data => {
      let html = `
        <h3>Available Books</h3>
        <table>
          <tr>
            <th>Book ID</th>
            <th>Title</th>
            <th>Author</th>
            <th>Available Copies</th>
          </tr>
      `;

      data.forEach(b => {
        html += `
          <tr>
            <td>${b.id}</td>
            <td>${b.title}</td>
            <td>${b.author}</td>
            <td>${b.available_copies}</td>
          </tr>
        `;
      });

      html += "</table>";
      content.innerHTML = html;
    });
}

function loadRecentBorrowed() {
  fetch("http://localhost:5000/admin/recent-borrowed")
    .then(res => res.json())
    .then(data => {
      let html = `
        <h3>Recently Borrowed Books</h3>
        <table>
          <tr>
            <th>User Name</th>
            <th>Book Name</th>
            <th>Borrow Date</th>
          </tr>
      `;

      data.forEach(r => {
        html += `
          <tr>
            <td>${r.user_name}</td>
            <td>${r.book_name}</td>
            <td>${r.borrow_date}</td>
          </tr>
        `;
      });

      html += "</table>";
      content.innerHTML = html;
    });
}

function borrowBook(bookId) {
  const userId = localStorage.getItem("userId");

  fetch("http://localhost:5000/user/borrow", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: userId,
      bookId: bookId
    })
  })
    .then(res => res.text())
    .then(msg => {
      alert(msg);
      location.reload(); // refresh available books
    });
}

console.log("script.js loaded");

/* =========================
   REGISTER USER
========================= */
function registerUser() {
  console.log("User register clicked");

  const nameVal = document.getElementById("userName").value;
  const emailVal = document.getElementById("userEmail").value;
  const passwordVal = document.getElementById("userPassword").value;

  if (!nameVal || !emailVal || !passwordVal) {
    alert("Please fill all fields");
    return;
  }

  fetch("http://localhost:5000/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: nameVal,
      email: emailVal,
      password: passwordVal,
      role: "user"
    })
  })
    .then(res => res.text())
    .then(msg => {
      alert(msg);
      if (msg === "Registered successfully") {
        location.href = "user-login.html";
      }
    })
    .catch(err => {
      console.error(err);
      alert("Registration error");
    });
}

/* =========================
   REGISTER ADMIN
========================= */
function registerAdmin() {
  console.log("Admin register clicked");

  const nameVal = document.getElementById("adminName").value;
  const emailVal = document.getElementById("adminEmail").value;
  const passwordVal = document.getElementById("adminPassword").value;

  if (!nameVal || !emailVal || !passwordVal) {
    alert("Please fill all fields");
    return;
  }

  fetch("http://localhost:5000/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: nameVal,
      email: emailVal,
      password: passwordVal,
      role: "admin"
    })
  })
    .then(res => res.text())
    .then(msg => {
      alert(msg);
      if (msg === "Registered successfully") {
        location.href = "admin-login.html";
      }
    })
    .catch(err => {
      console.error(err);
      alert("Registration error");
    });
}


function showIssueBook() {
  content.innerHTML = `
    <h3>Issue Book</h3>
    <input id="issueUserId" placeholder="User ID">
    <input id="issueBookId" placeholder="Book ID">
    <button onclick="issueBook()">Issue Book</button>
  `;
}

function issueBook() {
  fetch("http://localhost:5000/admin/issue-book", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: issueUserId.value,
      bookId: issueBookId.value
    })
  })
    .then(res => res.text())
    .then(msg => {
      alert(msg);
    });
}
