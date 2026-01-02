let books = JSON.parse(localStorage.getItem("books")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;

const bookList = document.getElementById("bookList");

function save() {
  localStorage.setItem("books", JSON.stringify(books));
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
}

/* LOGIN */
function login() {
  const role = document.getElementById("role").value;
  const username = document.getElementById("username").value.trim();

  if (!username) return alert("Enter username");

  currentUser = { role, username };
  save();

  document.getElementById("loginBox").classList.add("hidden");
  document.getElementById("libraryApp").classList.remove("hidden");

  if (role === "admin") {
    document.getElementById("adminPanel").classList.remove("hidden");
  }

  renderBooks();
}

function logout() {
  localStorage.removeItem("currentUser");
  location.reload();
}

/* BOOK FUNCTIONS */
function addBook() {
  const name = bookName.value.trim();
  const author = authorName.value.trim();

  if (!name || !author) return alert("Fill all fields");

  books.push({
    name,
    author,
    status: "Available",
    issuedTo: "",
    dueDate: "",
  });

  save();
  renderBooks();
}

function issueBook(index) {
  if (currentUser.role !== "student") return;

  const due = new Date();
  due.setDate(due.getDate() + 7);

  books[index].status = "Issued";
  books[index].issuedTo = currentUser.username;
  books[index].dueDate = due.toISOString().split("T")[0];

  save();
  renderBooks();
}

function returnBook(index) {
  books[index].status = "Available";
  books[index].issuedTo = "";
  books[index].dueDate = "";

  save();
  renderBooks();
}

/* FINE CALCULATION */
function calculateFine(dueDate) {
  if (!dueDate) return 0;

  const today = new Date();
  const due = new Date(dueDate);
  const diff = Math.floor((today - due) / (1000 * 60 * 60 * 24));

  return diff > 0 ? diff * 10 : 0; // ₹10 per day
}

/* RENDER */
function renderBooks() {
  bookList.innerHTML = "";
  const search = document.getElementById("search").value.toLowerCase();

  books.forEach((book, i) => {
    if (!book.name.toLowerCase().includes(search)) return;

    const fine = calculateFine(book.dueDate);

    bookList.innerHTML += `
      <tr>
        <td>${book.name}</td>
        <td>${book.author}</td>
        <td class="${book.status === "Available" ? "status-available" : "status-issued"}">${book.status}</td>
        <td>${book.issuedTo || "-"}</td>
        <td>${book.dueDate || "-"}</td>
        <td>₹${fine}</td>
        <td>
          ${
            book.status === "Available" && currentUser?.role === "student"
              ? `<button onclick="issueBook(${i})">Issue</button>`
              : ""
          }
          ${
            book.status === "Issued" && currentUser?.role === "admin"
              ? `<button onclick="returnBook(${i})">Return</button>`
              : ""
          }
        </td>
      </tr>
    `;
  });
}

/* AUTO LOGIN */
if (currentUser) {
  document.getElementById("loginBox").classList.add("hidden");
  document.getElementById("libraryApp").classList.remove("hidden");
  if (currentUser.role === "admin") {
    document.getElementById("adminPanel").classList.remove("hidden");
  }
  renderBooks();
}