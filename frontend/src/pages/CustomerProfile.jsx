
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./CustomerProfile.css";

function CustomerProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    username: "",
    phone: "",
    address: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/customers/me");

        setProfile({
          name: response.data.name || "",
          username: response.data.username || "",
          phone: response.data.phone || "",
          address: response.data.address || ""
        });
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previousProfile) => ({
      ...previousProfile,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await api.put("/customers/me", {
        name: profile.name,
        phone: profile.phone,
        address: profile.address
      });

      const updatedUser = {
        ...JSON.parse(localStorage.getItem("user") || "{}"),
        ...response.data.user
      };

      delete updatedUser.password;

      localStorage.setItem("user", JSON.stringify(updatedUser));

      setProfile((previousProfile) => ({
        ...previousProfile,
        ...response.data.user
      }));

      setMessage("Profile updated successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="customer-profile-page">
      <div className="profile-container">

        <h1>My Profile</h1>
        <p>View and update your personal information.</p>

        <button
          className="profile-back-btn"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Dashboard
        </button>

        {message && (
          <p className="profile-message">{message}</p>
        )}

        {loading ? (
          <p>Loading profile...</p>
        ) : (
          <form onSubmit={handleSubmit}>

            <label>Name</label>
            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleChange}
              required
            />

            <label>Username</label>
            <input
              type="text"
              value={profile.username}
              readOnly
            />

            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={profile.phone}
              onChange={handleChange}
              placeholder="Enter phone number"
            />

            <label>Address</label>
            <textarea
              name="address"
              value={profile.address}
              onChange={handleChange}
              placeholder="Enter your address"
              rows="3"
            />

            <button
              type="submit"
              disabled={saving}
            >
              {saving ? "Saving..." : "Update Profile"}
            </button>

          </form>
        )}

      </div>
    </div>
  );
}

export default CustomerProfile;
