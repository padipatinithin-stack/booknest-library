
const express = require("express");
const router = express.Router();

const {
    getMyFines,
    getAllFines
} = require("../controllers/fineController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Customer: View own fines
router.get("/my", protect, authorize("customer"), getMyFines);

// Admin: View all fines
router.get("/", protect, authorize("admin"), getAllFines);

module.exports = router;
