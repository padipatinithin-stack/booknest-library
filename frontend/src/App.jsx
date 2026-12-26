
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate
} from "react-router-dom";

import { useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Books from "./pages/Books";
import AdminBorrows from "./pages/AdminBorrows";
import AdminFines from "./pages/AdminFines";
import AdminCustomers from "./pages/AdminCustomers";
import AdminReservations from "./pages/AdminReservations";
import AdminReports from "./pages/AdminReports";
import CustomerProfile from "./pages/CustomerProfile";
import ChangePassword from "./pages/ChangePassword";
import Reservations from "./pages/Reservations";

import "./App.css";

function Home({ isLoggedIn, user, onLogout }) {
  const dashboardPath =
    user.role === "admin"
      ? "/admin-dashboard"
      : "/dashboard";

  return (
    <div className="app">
      <nav className="navbar">
        <a href="/" className="logo">
          📚 BOOK<span>NEST</span>
        </a>

        <div className="nav-links">
          <a href="/">Home</a>
          <a href="#books">Explore</a>
          <a href="#about">About</a>

          {!isLoggedIn ? (
            <>
              <a href="/login">Login</a>
              <a href="/register">Register</a>
            </>
          ) : (
            <>
              <a href={dashboardPath}>Dashboard</a>
              <button className="logout-btn" onClick={onLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <span className="tag">YOUR DIGITAL LIBRARY</span>

          <h1>
            Every Book Opens
            <br />
            <span>A New World.</span>
          </h1>

          <p>
            Discover amazing stories, explore new ideas and
            find your next favourite book with BOOKNEST.
            Your reading journey starts here.
          </p>

          <div className="hero-buttons">
            <button className="explore-btn">Explore Books →</button>
            <a href="#about" className="learn-btn">Learn More</a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>Easy</strong>
              <small>Book Discovery</small>
            </div>
            <div>
              <strong>Smart</strong>
              <small>Borrowing System</small>
            </div>
            <div>
              <strong>24/7</strong>
              <small>Library Access</small>
            </div>
          </div>
        </div>

        <div className="hero-art">
          <div className="circle"></div>

          <div className="book-stack">
            <div className="book book-one">
              THE ART OF<br />READING
            </div>
            <div className="book book-two">
              KNOWLEDGE<br />IS POWER
            </div>
            <div className="book book-three">
              DREAM<br />EXPLORE
            </div>
          </div>

          <div className="floating-note">
            ✦ Read. Learn. Grow.
          </div>
        </div>
      </section>

      <section className="features" id="about">
        <span className="tag">WHAT WE OFFER</span>
        <h2>Your Library, <span>Reimagined.</span></h2>

        <p className="section-desc">
          Everything you need for a better reading experience.
        </p>

        <div className="feature-container" id="books">
          <div className="feature-card">
            <div className="feature-icon">📖</div>
            <h3>Explore Books</h3>
            <p>Discover books from different authors and categories.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📚</div>
            <h3>Easy Borrowing</h3>
            <p>Borrow and return books through a simple system.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⏰</div>
            <h3>Fine Management</h3>
            <p>Keep track of borrowing dates and pending fines.</p>
          </div>
        </div>
      </section>

      <section className="quote-section">
        <h2>Build a habit. Discover a world.</h2>
        <p>One library. Countless possibilities.</p>
      </section>

      <footer>
        <h2>📚 BOOKNEST</h2>
        <p>Your Smart Library Management System</p>
        <small>© 2026 BOOKNEST. All Rights Reserved.</small>
      </footer>
    </div>
  );
}

function LoginPage({ onLogin }) {
  const navigate = useNavigate();

  const handleLogin = (loggedUser) => {
    onLogin(loggedUser);

    navigate(
      loggedUser.role === "admin"
        ? "/admin-dashboard"
        : "/dashboard",
      { replace: true }
    );
  };

  return <Login onLogin={handleLogin} />;
}

function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem("token")) && Boolean(user)
  );

  const handleLogin = (loggedUser) => {
    setUser(loggedUser);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setIsLoggedIn(false);
    window.location.replace("/");
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Home
              isLoggedIn={isLoggedIn}
              user={user || {}}
              onLogout={handleLogout}
            />
          }
        />

        <Route
          path="/login"
          element={<LoginPage onLogin={handleLogin} />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/dashboard"
          element={
            isLoggedIn && user?.role === "customer"
              ? <Dashboard onLogout={handleLogout} />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/reservations"
          element={
            isLoggedIn && user?.role === "customer"
              ? <Reservations />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/customer-profile"
          element={
            isLoggedIn && user?.role === "customer"
              ? <CustomerProfile />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/change-password"
          element={
            isLoggedIn && user?.role === "customer"
              ? <ChangePassword />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/admin-dashboard"
          element={
            isLoggedIn && user?.role === "admin"
              ? <AdminDashboard onLogout={handleLogout} />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/admin-books"
          element={
            isLoggedIn && user?.role === "admin"
              ? <Books />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/admin-borrows"
          element={
            isLoggedIn && user?.role === "admin"
              ? <AdminBorrows />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/admin-fines"
          element={
            isLoggedIn && user?.role === "admin"
              ? <AdminFines />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/admin-customers"
          element={
            isLoggedIn && user?.role === "admin"
              ? <AdminCustomers />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/admin-reservations"
          element={
            isLoggedIn && user?.role === "admin"
              ? <AdminReservations />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/admin-reports"
          element={
            isLoggedIn && user?.role === "admin"
              ? <AdminReports />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
