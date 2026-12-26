
const express = require("express");
const router = express.Router();

const {
    borrowBook,
    getMyBorrows,
    returnBook,
    getAllBorrows
} = require("../controllers/borrowController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Customer routes
router.post("/", protect, authorize("customer"), borrowBook);
router.get("/my", protect, authorize("customer"), getMyBorrows);
router.put("/:id/return", protect, authorize("customer"), returnBook);

// Admin route
router.get("/", protect, authorize("admin"), getAllBorrows);

module.exports = router;
