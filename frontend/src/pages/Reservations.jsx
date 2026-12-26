
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Reservations.css";

function Reservations() {
    const navigate = useNavigate();

    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const fetchReservations = async () => {
        try {
            const response = await api.get("/reservations/my");
            setReservations(response.data.reservations || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to fetch reservations"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReservations();
    }, []);

    const cancelReservation = async (id) => {
        try {
            const response = await api.delete(`/reservations/${id}`);

            setMessage(response.data.message);
            fetchReservations();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to cancel reservation"
            );
        }
    };

    const getStatusClass = (status) => {
        return `status-${status}`;
    };

    if (loading) {
        return <div className="reservations-container">Loading reservations...</div>;
    }

    return (
        <div className="reservations-container">

            <div className="reservations-header">
                <h2>My Reservations</h2>

                <button onClick={() => navigate("/dashboard")}>
                    Back to Dashboard
                </button>
            </div>

            {message && (
                <p className="reservation-message">{message}</p>
            )}

            {reservations.length === 0 ? (
                <p className="no-reservations">
                    You have no reservations yet.
                </p>
            ) : (
                <div className="reservations-list">

                    {reservations.map((reservation) => (
                        <div
                            className="reservation-card"
                            key={reservation._id}
                        >
                            <h3>
                                {reservation.book?.title || "Book unavailable"}
                            </h3>

                            <p>
                                Author: {reservation.book?.author || "N/A"}
                            </p>

                            <p>
                                Category: {reservation.book?.category || "N/A"}
                            </p>

                            <p>
                                Reservation Date:{" "}
                                {new Date(
                                    reservation.reservationDate
                                ).toLocaleDateString()}
                            </p>

                            <p>
                                Status:{" "}
                                <span className={getStatusClass(reservation.status)}>
                                    {reservation.status.toUpperCase()}
                                </span>
                            </p>

                            {["pending", "available"].includes(
                                reservation.status
                            ) && (
                                <button
                                    className="cancel-reservation-btn"
                                    onClick={() =>
                                        cancelReservation(reservation._id)
                                    }
                                >
                                    Cancel Reservation
                                </button>
                            )}

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default Reservations;
