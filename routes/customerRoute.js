
const express = require("express");
const router = express.Router();

const {
    getMyProfile,
    updateMyProfile,
    getAllCustomers,
    deleteCustomer
} = require("../controllers/customerController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Customer routes
router.get("/me", protect, getMyProfile);
router.put("/me", protect, updateMyProfile);

// Admin-only routes
router.get("/", protect, authorize("admin"), getAllCustomers);
router.delete("/:id", protect, authorize("admin"), deleteCustomer);

module.exports = router;
