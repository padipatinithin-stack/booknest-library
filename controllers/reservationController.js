
const Reservation = require("../models/Reservation");
const Book = require("../models/Book");

// CREATE RESERVATION
const createReservation = async (req, res) => {
    try {
        const { bookId } = req.body;

        if (!bookId) {
            return res.status(400).json({
                message: "Book ID is required"
            });
        }

        if (!require("mongoose").Types.ObjectId.isValid(bookId)) {
            return res.status(400).json({
                message: "Invalid book ID"
            });
        }

        const book = await Book.findById(bookId);

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        if (book.availableCopies > 0) {
            return res.status(400).json({
                message: "This book is currently available. You can borrow it directly."
            });
        }

        const existingReservation = await Reservation.findOne({
            customer: req.user.id,
            book: bookId,
            status: { $in: ["pending", "available"] }
        });

        if (existingReservation) {
            return res.status(400).json({
                message: "You already have an active reservation for this book."
            });
        }

        const reservation = await Reservation.create({
            customer: req.user.id,
            book: bookId
        });

        res.status(201).json({
            message: "Book reserved successfully!",
            reservation
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to reserve book",
            error: error.message
        });
    }
};


// GET CUSTOMER RESERVATIONS
const getMyReservations = async (req, res) => {
    try {
        const reservations = await Reservation.find({
            customer: req.user.id
        })
        .populate("book", "title author category availableCopies")
        .sort({ reservationDate: -1 });

        res.status(200).json({
            count: reservations.length,
            reservations
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch reservations",
            error: error.message
        });
    }
};


// CANCEL RESERVATION
const cancelReservation = async (req, res) => {
    try {
        const reservation = await Reservation.findOne({
            _id: req.params.id,
            customer: req.user.id
        });

        if (!reservation) {
            return res.status(404).json({
                message: "Reservation not found"
            });
        }

        if (!["pending", "available"].includes(reservation.status)) {
            return res.status(400).json({
                message: "This reservation cannot be cancelled."
            });
        }

        reservation.status = "cancelled";
        await reservation.save();

        res.status(200).json({
            message: "Reservation cancelled successfully!",
            reservation
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to cancel reservation",
            error: error.message
        });
    }
};


// ADMIN: GET ALL RESERVATIONS
const getAllReservations = async (req, res) => {
    try {
        const reservations = await Reservation.find()
            .populate("customer", "name username")
            .populate("book", "title author category")
            .sort({ reservationDate: -1 });

        res.status(200).json({
            count: reservations.length,
            reservations
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch all reservations",
            error: error.message
        });
    }
};


module.exports = {
    createReservation,
    getMyReservations,
    cancelReservation,
    getAllReservations
};
