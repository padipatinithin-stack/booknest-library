
import "./AdminFines.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminFines() {
  const navigate = useNavigate();

  const [fines, setFines] = useState([]);
  const [totalFine, setTotalFine] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchFines = async () => {
      try {
        const response = await api.get("/fines");

        setFines(response.data.fines || []);
        setTotalFine(response.data.totalFine || 0);
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          "Unable to load fine records."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFines();
  }, []);

  return (
    <div className="admin-fines-page">
      <h1>Admin Fine Management</h1>

      <button
        className="back-button"
        onClick={() => navigate("/admin-dashboard")}
      >
        ← Back to Dashboard
      </button>

      {loading ? (
        <p>Loading fine records...</p>
      ) : message ? (
        <p>{message}</p>
      ) : (
        <>
          <div className="fine-summary">
            <h3>Total Fine Amount</h3>
            <h2>₹{totalFine}</h2>
            <p>{fines.length} fine records</p>
          </div>

          {fines.length === 0 ? (
            <p>No fine records found.</p>
          ) : (
            <div className="fines-table-wrapper">
              <table className="fines-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Username</th>
                    <th>Book</th>
                    <th>Fine Amount</th>
                    <th>Borrow Date</th>
                    <th>Due Date</th>
                    <th>Return Date</th>
                    <th>Payment Status</th>
                  </tr>
                </thead>

                <tbody>
                  {fines.map((fine) => (
                    <tr key={fine._id}>
                      <td>{fine.customer?.name || "Unknown"}</td>
                      <td>{fine.customer?.username || "Unknown"}</td>
                      <td>{fine.book?.title || "Unknown"}</td>
                      <td>₹{fine.fineAmount}</td>

                      <td>
                        {fine.borrowDate
                          ? new Date(fine.borrowDate).toLocaleDateString()
                          : "-"}
                      </td>

                      <td>
                        {fine.dueDate
                          ? new Date(fine.dueDate).toLocaleDateString()
                          : "-"}
                      </td>

                      <td>
                        {fine.returnDate
                          ? new Date(fine.returnDate).toLocaleDateString()
                          : "Not returned"}
                      </td>

                      <td>
                        {fine.finePaid ? "Paid" : "Pending"}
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

export default AdminFines;
