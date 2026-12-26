
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./AdminReservations.css";

function AdminReservations() {
  const navigate = useNavigate();

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchReservations = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reservations");

      setReservations(response.data.reservations || []);
      setMessage("");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to fetch reservations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  return (
    <div className="admin-reservations-page">
      <div className="admin-reservations-header">
        <div>
          <h1>Book Reservations</h1>
          <p>View all customer book reservations.</p>
        </div>

        <button
          onClick={() => navigate("/admin-dashboard")}
        >
          Back to Dashboard
        </button>
      </div>

      <div className="reservation-summary">
        <h3>Total Reservations: {reservations.length}</h3>
      </div>

      {loading ? (
        <p>Loading reservations...</p>
      ) : message ? (
        <p className="reservation-error">{message}</p>
      ) : reservations.length === 0 ? (
        <p>No reservations found.</p>
      ) : (
        <div className="admin-reservations-table-wrapper">
          <table className="admin-reservations-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Username</th>
                <th>Book</th>
                <th>Author</th>
                <th>Category</th>
                <th>Reservation Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {reservations.map((reservation) => (
                <tr key={reservation._id}>
                  <td>
                    {reservation.customer?.name || "Unknown"}
                  </td>

                  <td>
                    {reservation.customer?.username || "N/A"}
                  </td>

                  <td>
                    {reservation.book?.title || "Book unavailable"}
                  </td>

                  <td>
                    {reservation.book?.author || "N/A"}
                  </td>

                  <td>
                    {reservation.book?.category || "N/A"}
                  </td>

                  <td>
                    {new Date(
                      reservation.reservationDate
                    ).toLocaleDateString()}
                  </td>

                  <td>
                    <span
                      className={`reservation-status ${reservation.status}`}
                    >
                      {reservation.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminReservations;
