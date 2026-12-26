
const User = require("../models/User");

// GET LOGGED-IN CUSTOMER PROFILE
const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json(user);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching profile"
        });
    }
};

// UPDATE LOGGED-IN CUSTOMER PROFILE
const updateMyProfile = async (req, res) => {
    try {
        const { name, phone, address } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { name, phone, address },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating profile"
        });
    }
};

// GET ALL CUSTOMERS (ADMIN)
const getAllCustomers = async (req, res) => {
    try {
        const customers = await User.find({ role: "customer" })
            .select("-password");

        res.status(200).json({
            count: customers.length,
            customers
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching customers"
        });
    }
};

// DELETE CUSTOMER (ADMIN)
const deleteCustomer = async (req, res) => {
    try {
        const customer = await User.findOneAndDelete({
            _id: req.params.id,
            role: "customer"
        });

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting customer"
        });
    }
};

module.exports = {
    getMyProfile,
    updateMyProfile,
    getAllCustomers,
    deleteCustomer
};
