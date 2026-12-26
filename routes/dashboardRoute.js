
const express = require("express");
const router = express.Router();

const {
    getDashboardStats,
    getMostBorrowedBooks
} = require("../controllers/dashboardController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/", protect, authorize("admin"), getDashboardStats);

router.get("/most-borrowed", protect, authorize("admin"), getMostBorrowedBooks);

module.exports = router;
