const User = require("../models/User");
const Booking = require("../models/Booking");

class UsersController {
    
    getProfile = async (req, res) => {
        const user = await User.findById(req._user._id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });

        const bookingsCount = await Booking.countDocuments({ guest: user._id });

        return res.status(200).json({ user, bookingsCount });
    };

    
    updateProfile = async (req, res) => {
        const { fullName, phone, preferences, nationalId } = req.body;

        const user = await User.findByIdAndUpdate(
            req._user._id,
            { fullName, phone, preferences, nationalId },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) return res.status(404).json({ message: "User not found" });

        return res.status(200).json({ message: "Profile updated successfully", user });
    };

    
    getAllUser = async (req, res) => {
        const user = await User.findById(req.params.id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });

        return res.status(200).json({ user });
    };

    
    changeTheRole = async (req, res) => {
        const { role } = req.body;

        const allowedRoles = ["guest", "vip", "staff", "manager", "receptionist"];
        if (!allowedRoles.includes(role)) {
            return res.status(400).json({ message: "Invalid role" });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { new: true }
        ).select("-password");

        if (!user) return res.status(404).json({ message: "User not found" });

        return res.status(200).json({ message: "Role updated successfully", user });
    };

    
    removeUser = async (req, res) => {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        ).select("-password");

        if (!user) return res.status(404).json({ message: "User not found" });

        return res.status(200).json({ message: "User deactivated successfully", user });
    };
}

module.exports = new UsersController();
