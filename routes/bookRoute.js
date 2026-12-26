
const express = require("express");
const router = express.Router();

const {
    addBook,
    getAllBooks,
    getBookById,
    updateBook,
    deleteBook
} = require("../controllers/bookController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Public routes
router.get("/", getAllBooks);
router.get("/:id", getBookById);

// Admin-only routes
router.post("/", protect, authorize("admin"), addBook);
router.put("/:id", protect, authorize("admin"), updateBook);
router.delete("/:id", protect, authorize("admin"), deleteBook);

module.exports = router;
