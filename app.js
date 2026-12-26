
const express = require("express");

const app = express();

const authRoutes = require("./routes/authRoute");
const customerRoutes = require("./routes/customerRoute");
const bookRoutes = require("./routes/bookRoute");
const borrowRoutes = require("./routes/borrowRoute");
const fineRoutes = require("./routes/fineRoute");
const dashboardRoutes = require("./routes/dashboardRoute");
const reservationRoutes = require("./routes/reservationRoute");

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome to BookNest API");
});

app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/borrows", borrowRoutes);
app.use("/api/fines", fineRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reservations", reservationRoutes);

module.exports = app;
