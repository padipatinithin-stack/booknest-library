
const Book = require("../models/Book");

// ADD BOOK (ADMIN)
const addBook = async (req, res) => {
    try {
        const {
            title, author, category, isbn,
            description, price, totalCopies, availableCopies
        } = req.body;

        if (
            !title || !author || !category || !isbn ||
            price == null || totalCopies == null || availableCopies == null
        ) {
            return res.status(400).json({
                message: "Please provide all required book details"
            });
        }

        if (
            !Number.isInteger(totalCopies) ||
            !Number.isInteger(availableCopies) ||
            totalCopies < 0 ||
            availableCopies < 0 ||
            availableCopies > totalCopies
        ) {
            return res.status(400).json({
                message: "Invalid book copy counts"
            });
        }

        const book = await Book.create(req.body);

        res.status(201).json({
            message: "Book added successfully",
            book
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "ISBN already exists"
            });
        }

        res.status(500).json({
            message: "Error adding book"
        });
    }
};

// GET ALL BOOKS
const getAllBooks = async (req, res) => {
    try {
        const books = await Book.find();

        res.status(200).json({
            count: books.length,
            books
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching books"
        });
    }
};

// GET SINGLE BOOK
const getBookById = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        res.status(200).json(book);

    } catch (error) {
        res.status(400).json({
            message: "Invalid book ID"
        });
    }
};

// UPDATE BOOK (ADMIN)
const updateBook = async (req, res) => {
    try {
        const allowedFields = [
            "title", "author", "category", "isbn",
            "description", "price", "totalCopies",
            "availableCopies"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (
            updates.totalCopies !== undefined &&
            (!Number.isInteger(updates.totalCopies) || updates.totalCopies < 0)
        ) {
            return res.status(400).json({
                message: "Invalid total copies"
            });
        }

        if (
            updates.availableCopies !== undefined &&
            (!Number.isInteger(updates.availableCopies) || updates.availableCopies < 0)
        ) {
            return res.status(400).json({
                message: "Invalid available copies"
            });
        }

        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        Object.assign(book, updates);

        if (book.availableCopies > book.totalCopies) {
            return res.status(400).json({
                message: "Available copies cannot exceed total copies"
            });
        }

        await book.save();

        res.status(200).json({
            message: "Book updated successfully",
            book
        });

    } catch (error) {
        res.status(400).json({
            message: "Error updating book"
        });
    }
};

// DELETE BOOK (ADMIN)
const deleteBook = async (req, res) => {
    try {
        const book = await Book.findByIdAndDelete(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        res.status(200).json({
            message: "Book deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Error deleting book"
        });
    }
};

module.exports = {
    addBook,
    getAllBooks,
    getBookById,
    updateBook,
    deleteBook
};
