
const Borrow = require("../models/Borrow");

// Customer: View my fines
const getMyFines = async (req, res) => {
    try {
        const fines = await Borrow.find({
            customer: req.user.id,
            fineAmount: { $gt: 0 }
        })
        .populate("book", "title author")
        .select("book fineAmount finePaid borrowDate dueDate returnDate");

        const totalFine = fines.reduce(
            (sum, fine) => sum + fine.fineAmount,
            0
        );

        res.status(200).json({
            count: fines.length,
            totalFine,
            fines
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching fines",
            error: error.message
        });
    }
};

// Admin: View all fines
const getAllFines = async (req, res) => {
    try {
        const fines = await Borrow.find({
            fineAmount: { $gt: 0 }
        })
        .populate("customer", "name username")
        .populate("book", "title author")
        .sort({ returnDate: -1 });

        const totalFine = fines.reduce(
            (sum, fine) => sum + fine.fineAmount,
            0
        );

        res.status(200).json({
            count: fines.length,
            totalFine,
            fines
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching all fines",
            error: error.message
        });
    }
};

module.exports = {
    getMyFines,
    getAllFines
};
