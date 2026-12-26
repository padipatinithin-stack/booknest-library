
const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Book",
        required: true
    },

    reservationDate: {
        type: Date,
        default: Date.now
    },

    status: {
        type: String,
        enum: ["pending", "available", "cancelled", "fulfilled"],
        default: "pending"
    },

    notified: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

module.exports = mongoose.model(
    "Reservation",
    reservationSchema
);
