
const mongoose = require("mongoose");
const Borrow = require("../models/Borrow");
const Book = require("../models/Book");
const Reservation = require("../models/Reservation");

// Borrow a book
const borrowBook = async (req, res) => {
    try {
        const { bookId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(bookId)) {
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

        const existingBorrow = await Borrow.findOne({
            customer: req.user.id,
            book: bookId,
            status: "borrowed"
        });

        if (existingBorrow) {
            return res.status(400).json({
                message: "You have already borrowed this book"
            });
        }

        const customerReservation = await Reservation.findOne({
            customer: req.user.id,
            book: bookId,
            status: "available"
        });

        const reservedCount = await Reservation.countDocuments({
            book: bookId,
            status: "available"
        });

        const freeCopies = book.availableCopies - reservedCount;

        if (!customerReservation && freeCopies <= 0) {
            return res.status(400).json({
                message: "No copies available for borrowing. Please reserve this book."
            });
        }

        const updatedBook = await Book.findOneAndUpdate(
            {
                _id: bookId,
                availableCopies: { $gt: 0 }
            },
            {
                $inc: { availableCopies: -1 }
            },
            {
                new: true
            }
        );

        if (!updatedBook) {
            return res.status(400).json({
                message: "No copies available"
            });
        }

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14);

        const borrow = await Borrow.create({
            customer: req.user.id,
            book: bookId,
            dueDate
        });

        if (customerReservation) {
            customerReservation.status = "fulfilled";
            await customerReservation.save();
        }

        res.status(201).json({
            message: "Book borrowed successfully",
            borrow
        });

    } catch (error) {
        res.status(500).json({
            message: "Error borrowing book",
            error: error.message
        });
    }
};


// View my borrowed books
const getMyBorrows = async (req, res) => {
    try {
        const borrows = await Borrow.find({
            customer: req.user.id
        })
        .populate("book", "title author category")
        .sort({ borrowDate: -1 });

        res.status(200).json({
            count: borrows.length,
            borrows
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching borrowing records",
            error: error.message
        });
    }
};


// Return a borrowed book
const returnBook = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid borrowing ID"
            });
        }

        const borrow = await Borrow.findOne({
            _id: req.params.id,
            customer: req.user.id,
            status: "borrowed"
        });

        if (!borrow) {
            return res.status(404).json({
                message: "Active borrowing record not found"
            });
        }

        const returnDate = new Date();
        const finePerDay = 10;

        const lateMilliseconds =
            returnDate - borrow.dueDate;

        const lateDays = Math.max(
            0,
            Math.ceil(lateMilliseconds / (1000 * 60 * 60 * 24))
        );

        const fineAmount = lateDays * finePerDay;

        const updatedBorrow = await Borrow.findOneAndUpdate(
            {
                _id: borrow._id,
                status: "borrowed"
            },
            {
                $set: {
                    status: "returned",
                    returnDate,
                    fineAmount,
                    finePaid: fineAmount === 0
                }
            },
            { new: true }
        );

        if (!updatedBorrow) {
            return res.status(400).json({
                message: "Book has already been returned"
            });
        }

        await Book.findByIdAndUpdate(borrow.book, {
            $inc: { availableCopies: 1 }
        });

        const nextReservation = await Reservation.findOne({
            book: borrow.book,
            status: "pending"
        }).sort({ reservationDate: 1, createdAt: 1 });

        if (nextReservation) {
            nextReservation.status = "available";
            nextReservation.notified = true;
            await nextReservation.save();
        }

        res.status(200).json({
            message: "Book returned successfully",
            lateDays,
            fineAmount,
            finePaid: updatedBorrow.finePaid,
            reservationUpdated: Boolean(nextReservation),
            borrow: updatedBorrow
        });

    } catch (error) {
        res.status(500).json({
            message: "Error returning book",
            error: error.message
        });
    }
};


// Admin: View all borrowing records
const getAllBorrows = async (req, res) => {
    try {
        const borrows = await Borrow.find()
            .populate("customer", "name username")
            .populate("book", "title author category")
            .sort({ borrowDate: -1 });

        res.status(200).json({
            count: borrows.length,
            borrows
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching all borrowing records",
            error: error.message
        });
    }
};


module.exports = {
    borrowBook,
    getMyBorrows,
    returnBook,
    getAllBorrows
};
