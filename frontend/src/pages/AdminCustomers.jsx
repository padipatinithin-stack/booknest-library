
import "./AdminCustomers.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminCustomers() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [searchCustomer, setSearchCustomer] = useState("");

  const fetchCustomers = async () => {
    try {
      const response = await api.get("/customers");

      setCustomers(response.data.customers || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to load customers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/customers/${id}`);

      setCustomers((previousCustomers) =>
        previousCustomers.filter(
          (customer) => customer._id !== id
        )
      );

      setMessage("Customer deleted successfully.");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to delete customer."
      );
    }
  };

  const filteredCustomers = customers.filter((customer) => {
    const name = customer.name || "";
    const username = customer.username || "";

    return (
      name.toLowerCase().includes(searchCustomer.toLowerCase()) ||
      username.toLowerCase().includes(searchCustomer.toLowerCase())
    );
  });

  return (
    <div className="admin-customers-page">

      <h1>Customer Management</h1>

      <button
        className="back-button"
        onClick={() => navigate("/admin-dashboard")}
      >
        ← Back to Dashboard
      </button>

      {message && <p className="customer-message">{message}</p>}

      {loading ? (
        <p>Loading customers...</p>
      ) : (
        <>
          <div className="customer-summary">
            <h3>Total Customers</h3>
            <h2>{customers.length}</h2>
          </div>

          <div className="customer-search">
            <input
              type="text"
              placeholder="Search by customer name or username..."
              value={searchCustomer}
              onChange={(e) => setSearchCustomer(e.target.value)}
            />
          </div>

          {filteredCustomers.length === 0 ? (
            <p>No customers found.</p>
          ) : (
            <div className="customers-table-wrapper">

              <table className="customers-table">

                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Username</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer._id}>
                      <td>{customer.name || "-"}</td>
                      <td>{customer.username || "-"}</td>
                      <td>{customer.phone || "-"}</td>
                      <td>{customer.address || "-"}</td>
                      <td>
                        <button
                          className="delete-customer-btn"
                          onClick={() => handleDelete(customer._id)}
                        >
                          Delete
                        </button>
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

export default AdminCustomers;
