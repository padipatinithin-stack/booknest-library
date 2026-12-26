
const Book = require("../models/Book");
const User = require("../models/User");
const Borrow = require("../models/Borrow");

const getDashboardStats = async (req, res) => {
    try {
        const totalBooks = await Book.countDocuments();

        const totalCustomers = await User.countDocuments({
            role: "customer"
        });

        const activeBorrows = await Borrow.countDocuments({
            status: "borrowed"
        });

        const returnedBooks = await Borrow.countDocuments({
            status: "returned"
        });

        const totalFines = await Borrow.aggregate([
            {
                $group: {
                    _id: null,
                    total: { $sum: "$fineAmount" }
                }
            }
        ]);

        const pendingFines = await Borrow.aggregate([
            {
                $match: {
                    finePaid: false,
                    fineAmount: { $gt: 0 }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$fineAmount" }
                }
            }
        ]);

        res.status(200).json({
            totalBooks,
            totalCustomers,
            activeBorrows,
            returnedBooks,
            totalFines: `₹${totalFines[0]?.total || 0}`,
            pendingFines: `₹${pendingFines[0]?.total || 0}`
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching dashboard statistics",
            error: error.message
        });
    }
};


const getMostBorrowedBooks = async (req, res) => {
    try {
        const books = await Borrow.aggregate([
            {
                $group: {
                    _id: "$book",
                    borrowCount: { $sum: 1 }
                }
            },
            {
                $sort: {
                    borrowCount: -1
                }
            },
            {
                $limit: 5
            },
            {
                $lookup: {
                    from: "books",
                    localField: "_id",
                    foreignField: "_id",
                    as: "bookDetails"
                }
            },
            {
                $unwind: "$bookDetails"
            },
            {
                $project: {
                    _id: 0,
                    title: "$bookDetails.title",
                    author: "$bookDetails.author",
                    borrowCount: 1
                }
            }
        ]);

        res.status(200).json({
            count: books.length,
            mostBorrowedBooks: books
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching most borrowed books",
            error: error.message
        });
    }
};

module.exports = {
    getDashboardStats,
    getMostBorrowedBooks
};
