
const express = require("express");
const router = express.Router();

const {
    createReservation,
    getMyReservations,
    cancelReservation,
    getAllReservations
} = require("../controllers/reservationController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Customer routes
router.post(
    "/",
    protect,
    authorize("customer"),
    createReservation
);

router.get(
    "/my",
    protect,
    authorize("customer"),
    getMyReservations
);

router.delete(
    "/:id",
    protect,
    authorize("customer"),
    cancelReservation
);

// Admin route
router.get(
    "/",
    protect,
    authorize("admin"),
    getAllReservations
);

module.exports = router;
