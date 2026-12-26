
import "./AdminBorrows.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminBorrows() {
  const navigate = useNavigate();

  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [searchBook, setSearchBook] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    const fetchBorrows = async () => {
      try {
        const response = await api.get("/borrows");

        setBorrows(
          response.data.borrows ||
          response.data ||
          []
        );
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          "Unable to load borrowing records."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBorrows();
  }, []);

  const categories = [
    ...new Set(
      borrows
        .map((borrow) => borrow.book?.category)
        .filter(Boolean)
    )
  ].sort();

  const filteredBorrows = borrows.filter((borrow) => {
    const bookTitle = borrow.book?.title || "";
    const bookCategory = borrow.book?.category || "";

    const matchesSearch = bookTitle
      .toLowerCase()
      .includes(searchBook.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      bookCategory === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="admin-borrows-page">

      <h1>Admin Borrowings</h1>

      <button
        className="back-button"
        onClick={() => navigate("/admin-dashboard")}
      >
        ← Back to Dashboard
      </button>

      {loading ? (
        <p>Loading borrowing records...</p>
      ) : message ? (
        <p>{message}</p>
      ) : borrows.length === 0 ? (
        <p>No borrowing records found.</p>
      ) : (
        <>

          <div className="borrow-filters">

            <input
              type="text"
              placeholder="Search book by title..."
              value={searchBook}
              onChange={(e) => setSearchBook(e.target.value)}
            />

            <select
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

          </div>

          <p>
            Showing {filteredBorrows.length} of {borrows.length} records
          </p>

          {filteredBorrows.length === 0 ? (
            <p>No matching borrowing records found.</p>
          ) : (

            <div className="books-table-wrapper">

              <table className="books-table">

                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Book</th>
                    <th>Category</th>
                    <th>Borrow Date</th>
                    <th>Due Date</th>
                    <th>Return Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBorrows.map((borrow) => (
                    <tr key={borrow._id}>

                      <td>
                        {borrow.customer?.name || "Unknown"}
                      </td>

                      <td>
                        {borrow.book?.title || "Unknown"}
                      </td>

                      <td>
                        {borrow.book?.category || "Unknown"}
                      </td>

                      <td>
                        {borrow.borrowDate
                          ? new Date(borrow.borrowDate).toLocaleDateString()
                          : "-"}
                      </td>

                      <td>
                        {borrow.dueDate
                          ? new Date(borrow.dueDate).toLocaleDateString()
                          : "-"}
                      </td>

                      <td>
                        {borrow.returnDate
                          ? new Date(borrow.returnDate).toLocaleDateString()
                          : "Not returned"}
                      </td>

                      <td>
                        {borrow.status || "Unknown"}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </>
      )}

    </div>
  );
}

export default AdminBorrows;
