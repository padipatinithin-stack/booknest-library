
import { useState } from "react";
import api from "../services/api";
import "./Login.css";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await api.post("/auth/login", {
        username,
        password
      });

      const loggedUser = response.data.user;

      if (!response.data.token || !loggedUser || !loggedUser.role) {
        setMessage("Invalid login response from server.");
        return;
      }

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(loggedUser));

      setMessage("Login successful!");

      onLogin(loggedUser);

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Login failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form
        className="login-card"
        onSubmit={handleLogin}
        autoComplete="on"
      >
        <h1>Welcome Back</h1>
        <p>Login to your BOOKNEST account</p>

        <label htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          name="username"
          autoComplete="username"
          placeholder="Enter your username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        {message && (
          <p className="login-message">{message}</p>
        )}
      </form>
    </div>
  );
}

export default Login;
