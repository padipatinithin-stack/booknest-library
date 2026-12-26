
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard({ onLogout }) {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [mostBorrowed, setMostBorrowed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState("");

  const showMessage = (text) => {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 4000);
  };

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, booksResponse] = await Promise.all([
        api.get("/dashboard"),
        api.get("/dashboard/most-borrowed")
      ]);

      const statsData =
        statsResponse.data.stats || statsResponse.data;

      const booksData =
        booksResponse.data.mostBorrowedBooks ||
        booksResponse.data.books ||
        booksResponse.data.mostBorrowed ||
        [];

      setStats(statsData);

      setMostBorrowed(
        Array.isArray(booksData) ? booksData : []
      );

      return true;

    } catch (error) {
      console.error("Dashboard Error:", error);

      showMessage(
        error.response?.data?.message ||
        "Unable to load dashboard data."
      );

      return false;

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setMessage("");

    const success = await fetchDashboardData();

    if (success) {
      showMessage("Dashboard refreshed successfully!");
    }
  };

  return (
    <div className="admin-dashboard">

      <header className="admin-header">
        <h2>📚 BOOKNEST ADMIN</h2>

        <div>
          <span>Administrator</span>

          <button onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="admin-content">

        <h1>Admin Dashboard</h1>

        <p>Manage your library from one place.</p>

        <button onClick={() => navigate("/admin-books")}>
          📚 Manage Books
        </button>

        <button onClick={() => navigate("/admin-borrows")}>
          📋 View All Borrowings
        </button>

        <button onClick={() => navigate("/admin-fines")}>
          💰 Manage Fines
        </button>

        <button onClick={() => navigate("/admin-customers")}>
          👥 Manage Customers
        </button>

        <button onClick={() => navigate("/admin-reservations")}>
          📖 Book Reservations
        </button>

        <button onClick={() => navigate("/admin-reports")}>
          📊 Reports (PDF / Excel)
        </button>

        <button
          onClick={handleRefresh}
          disabled={loading || refreshing}
        >
          {refreshing
            ? "Refreshing..."
            : "↻ Refresh Dashboard"}
        </button>

        {message && <p>{message}</p>}

        {loading ? (
          <p>Loading dashboard statistics...</p>
        ) : stats ? (
          <>

            <section className="admin-stats">

              <div className="admin-card">
                <h2>{stats.totalBooks ?? 0}</h2>
                <p>Total Books</p>
              </div>

              <div className="admin-card">
                <h2>{stats.totalCustomers ?? 0}</h2>
                <p>Total Customers</p>
              </div>

              <div className="admin-card">
                <h2>{stats.activeBorrows ?? 0}</h2>
                <p>Active Borrowings</p>
              </div>

              <div className="admin-card">
                <h2>{stats.returnedBooks ?? 0}</h2>
                <p>Returned Books</p>
              </div>

              <div className="admin-card">
                <h2>{stats.totalFines ?? "₹0"}</h2>
                <p>Total Fines</p>
              </div>

              <div className="admin-card">
                <h2>{stats.pendingFines ?? "₹0"}</h2>
                <p>Pending Fines</p>
              </div>

            </section>

            <section className="admin-section">

              <h2>Most Borrowed Books</h2>

              {mostBorrowed.length === 0 ? (
                <p>No borrowing records available.</p>
              ) : (

                <div className="admin-table-wrapper">

                  <table className="admin-table">

                    <thead>
                      <tr>
                        <th>Book Title</th>
                        <th>Author</th>
                        <th>Borrow Count</th>
                      </tr>
                    </thead>

                    <tbody>
                      {mostBorrowed.map((book, index) => (
                        <tr key={book._id || index}>
                          <td>{book.title || "Unknown"}</td>
                          <td>{book.author || "Unknown"}</td>
                          <td>{book.borrowCount ?? 0}</td>
                        </tr>
                      ))}
                    </tbody>

                  </table>

                </div>

              )}

            </section>

          </>
        ) : (
          <p>Dashboard data is unavailable.</p>
        )}

      </main>

    </div>
  );
}

export default AdminDashboard;
