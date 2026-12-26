
import { useState } from "react";
import api from "../services/api";
import "./Register.css";
import { useNavigate } from "react-router-dom";

function Register() {
  const [form, setForm] = useState({
    name: "",
    username: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await api.post("/auth/register", form);

      setMessage(response.data.message || "Registration successful!");

      setForm({
        name: "",
        username: "",
        password: ""
      });

      setTimeout(() => {
        navigate("/login");
      }, 1000);

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Registration failed."
      );
    }
  };

  return (
    <div className="register-page">
      <form className="register-card" onSubmit={handleRegister}>
        <h1>Create Account</h1>
        <p>Join BOOKNEST and start your reading journey.</p>

        <label>Full Name</label>
        <input
          type="text"
          name="name"
          placeholder="Enter your name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <label>Username</label>
        <input
          type="text"
          name="username"
          placeholder="Choose a username"
          value={form.username}
          onChange={handleChange}
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          placeholder="Create a password"
          value={form.password}
          onChange={handleChange}
          minLength="6"
          required
        />

        <button type="submit">Create Account</button>

        {message && <p className="register-message">{message}</p>}
      </form>
    </div>
  );
}

export default Register;
