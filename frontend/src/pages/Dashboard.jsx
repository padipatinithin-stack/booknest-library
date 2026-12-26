
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Dashboard.css";

function Dashboard({ onLogout }) {
  const navigate = useNavigate();

  const [user] = useState(
    JSON.parse(localStorage.getItem("user") || "{}")
  );

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [borrowing, setBorrowing] = useState(false);
  const [returning, setReturning] = useState(false);
  const [reserving, setReserving] = useState(false);
  const [myBorrows, setMyBorrows] = useState([]);
  const [myFines, setMyFines] = useState([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const showMessage = (text) => {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 4000);
  };

  const fetchBooks = async () => {
    try {
      const response = await api.get("/books");
      setBooks(response.data.books || response.data);
    } catch (error) {
      showMessage("Unable to load books.");
    } finally {
      setLoading(false);
    }
  };

  const fetchMyBorrows = async () => {
    try {
      const response = await api.get("/borrows/my");
      setMyBorrows(response.data.borrows || response.data);
    } catch (error) {
      console.error("Unable to load borrowed books:", error);
    }
  };

  const fetchMyFines = async () => {
    try {
      const response = await api.get("/fines/my");
      setMyFines(response.data.fines || response.data);
    } catch (error) {
      console.error("Unable to load fines:", error);
    }
  };

  const refreshDashboard = async () => {
    setRefreshing(true);
    setMessage("");

    try {
      await Promise.all([
        fetchBooks(),
        fetchMyBorrows(),
        fetchMyFines()
      ]);

      showMessage("Dashboard refreshed successfully!");
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBooks();
    fetchMyBorrows();
    fetchMyFines();
  }, []);

  const handleBorrow = async (bookId) => {
    const confirmed = window.confirm(
      "Are you sure you want to borrow this book?"
    );

    if (!confirmed) return;

    setBorrowing(true);

    try {
      const response = await api.post("/borrows", { bookId });

      showMessage(
        response.data.message || "Book borrowed successfully!"
      );

      await fetchBooks();
      await fetchMyBorrows();
      await fetchMyFines();
    } catch (error) {
      showMessage(
        error.response?.data?.message || "Unable to borrow book."
      );

      await fetchBooks();
      await fetchMyBorrows();
    } finally {
      setBorrowing(false);
    }
  };

  const handleReserve = async (bookId) => {
    const confirmed = window.confirm(
      "This book is currently unavailable. Do you want to reserve it?"
    );

    if (!confirmed) return;

    setReserving(true);

    try {
      const response = await api.post("/reservations", {
        bookId
      });

      showMessage(
        response.data.message || "Book reserved successfully!"
      );

      await fetchBooks();
    } catch (error) {
      showMessage(
        error.response?.data?.message ||
        "Unable to reserve book."
      );
    } finally {
      setReserving(false);
    }
  };

  const handleReturn = async (borrowId) => {
    const confirmed = window.confirm(
      "Are you sure you want to return this book?"
    );

    if (!confirmed) return;

    setReturning(true);

    try {
      const response = await api.put(
        `/borrows/${borrowId}/return`
      );

      showMessage(
        response.data.message || "Book returned successfully!"
      );

      await fetchBooks();
      await fetchMyBorrows();
      await fetchMyFines();
    } catch (error) {
      showMessage(
        error.response?.data?.message || "Unable to return book."
      );
    } finally {
      setReturning(false);
    }
  };

  const totalFine = myFines.reduce(
    (total, fine) => total + Number(fine.fineAmount || 0),
    0
  );

  const categories = [
    ...new Set(
      books.map((book) => book.category).filter(Boolean)
    )
  ];

  const filteredBooks = books.filter((book) => {
    const matchesSearch = [
      book.title,
      book.author,
      book.category
    ].some((value) =>
      (value || "").toLowerCase().includes(search.toLowerCase())
    );

    const matchesCategory =
      selectedCategory === "All" ||
      book.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <h2>📚 BOOKNEST</h2>

        <div className="dashboard-header-actions">
          <button
            className="dashboard-refresh-btn"
            onClick={refreshDashboard}
            disabled={refreshing}
          >
            {refreshing ? "Refreshing..." : "↻ Refresh"}
          </button>

          <button
            className="dashboard-home-btn"
            onClick={() => window.location.href = "/"}
          >
            ← Back to Home
          </button>

          <button
            className="dashboard-home-btn"
            onClick={() => navigate("/reservations")}
          >
            📋 My Reservations
          </button>

          <button
            className="dashboard-home-btn"
            onClick={() => navigate("/customer-profile")}
          >
            👤 My Profile
          </button>

          <button
            className="dashboard-home-btn"
            onClick={() => navigate("/change-password")}
          >
            🔒 Change Password
          </button>

          <span>Customer Dashboard</span>

          <button
            className="dashboard-logout-btn"
            onClick={onLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <section className="welcome-section">
          <p>YOUR READING JOURNEY STARTS HERE</p>
          <h1>Welcome, {user.name || "Reader"}!</h1>
          <p>Discover your next favourite book.</p>
        </section>

        <section className="dashboard-stats">
          <div className="dashboard-card">
            <h3>{books.length}</h3>
            <p>Available Book Listings</p>
          </div>

          <div className="dashboard-card">
            <h3>
              {myBorrows.filter(
                (borrow) => borrow.status === "borrowed"
              ).length}
            </h3>
            <p>Currently Borrowed Books</p>
          </div>

          <div className="dashboard-card">
            <h3>₹{totalFine}</h3>
            <p>My Pending Fines</p>
          </div>
        </section>

        <section className="books-section">
          <h2>Explore Books</h2>

          <input
            type="text"
            className="book-search"
            placeholder="Search by book title, author or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="category-filter"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          {message && (
            <p className="borrow-message">{message}</p>
          )}

          {loading ? (
            <p className="loading-message">
              Loading books...
            </p>
          ) : filteredBooks.length === 0 ? (
            <p>No books found matching your search or category.</p>
          ) : (
            <div className="dashboard-books">
              {filteredBooks.map((book) => (
                <div className="dashboard-book" key={book._id}>
                  <h3>{book.title}</h3>
                  <p>Author: {book.author}</p>
                  <p>Category: {book.category}</p>

                  <p>
                    Available Copies: {book.availableCopies}
                  </p>

                  <p className={
                    book.availableCopies > 0
                      ? "book-available"
                      : "book-unavailable"
                  }>
                    Status: {book.availableCopies > 0
                      ? "Available"
                      : "Out of Stock"}
                  </p>

                  {book.availableCopies > 0 ? (
                    <button
                      className="borrow-btn"
                      onClick={() => handleBorrow(book._id)}
                      disabled={borrowing || reserving}
                    >
                      {borrowing ? "Borrowing..." : "Borrow Book"}
                    </button>
                  ) : (
                    <button
                      className="borrow-btn"
                      onClick={() => handleReserve(book._id)}
                      disabled={reserving || borrowing}
                    >
                      {reserving ? "Reserving..." : "Reserve Book"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="books-section">
          <h2>My Borrowed Books</h2>

          {myBorrows.length === 0 ? (
            <p>You have not borrowed any books yet.</p>
          ) : (
            <div className="dashboard-books">
              {myBorrows.map((borrow) => (
                <div className="dashboard-book" key={borrow._id}>
                  <h3>
                    {borrow.book?.title || "Book details unavailable"}
                  </h3>

                  <p>
                    Author: {borrow.book?.author || "Unknown"}
                  </p>

                  <p>
                    Borrow Date: {borrow.borrowDate
                      ? new Date(borrow.borrowDate).toLocaleDateString()
                      : "Not available"}
                  </p>

                  <p>
                    Due Date: {borrow.dueDate
                      ? new Date(borrow.dueDate).toLocaleDateString()
                      : "Not available"}
                  </p>

                  <p className={
                    borrow.status === "borrowed"
                      ? "borrow-status"
                      : "returned-status"
                  }>
                    Status: {borrow.status === "borrowed"
                      ? "Borrowed"
                      : "Returned"}
                  </p>

                  {borrow.status === "borrowed" && (
                    <button
                      className="borrow-btn"
                      onClick={() => handleReturn(borrow._id)}
                      disabled={returning}
                    >
                      {returning ? "Returning..." : "Return Book"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="books-section">
          <h2>My Fines</h2>

          {myFines.length === 0 ? (
            <p>You have no pending fines. Keep reading!</p>
          ) : (
            <>
              <h3>Total Pending Fine: ₹{totalFine}</h3>

              <div className="dashboard-books">
                {myFines.map((fine) => (
                  <div className="dashboard-book" key={fine._id}>
                    <h3>{fine.book?.title || "Book Fine"}</h3>

                    <p>Fine Amount: ₹{fine.fineAmount}</p>

                    <p className="fine-pending">
                      Payment Status: Pending
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
