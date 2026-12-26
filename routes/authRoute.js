
const express = require("express");
const router = express.Router();

const {
    register,
    login,
    changePassword
} = require("../controllers/authControllers");

const { protect } = require("../middleware/authMiddleware");

router.post("/register", register);

router.post("/login", login);

// Protected profile route
router.get("/profile", protect, (req, res) => {
    res.json({
        message: "Protected route accessed successfully",
        user: req.user
    });
});

// Change password
router.put("/change-password", protect, changePassword);

module.exports = router;
