const User = require("../models/User");
const jwtService = require("../utils/jwtService");
const passwordService = require("../utils/passwordService");

const ROLE_SECRETS = {
    [process.env.ADMIN_SECRET]: "admin",
    [process.env.MANAGER_SECRET]: "manager",
    [process.env.RECEPTIONIST_SECRET]: "receptionist",
    [process.env.STAFF_SECRET]: "staff",
};

class AuthController {
    signUp = async (req, res) => {
        const { fullName, email, password, phone, nationalId, birthDate, secretCode } = req.body;

        const isEmailExist = await User.findOne({ email });
        if (isEmailExist) return res.status(400).json({ message: "Email already exists" });

        const isPhoneExist = await User.findOne({ phone });
        if (isPhoneExist) return res.status(400).json({ message: "Phone already exists" });

        const isNationalIdExist = await User.findOne({ nationalId });
        if (isNationalIdExist) return res.status(400).json({ message: "NationalId already exists" });

        const hashedPassword = await passwordService.hashPassword(password);

        
        const role = (secretCode && ROLE_SECRETS[secretCode]) || "guest";

        let user = await User.create({ fullName, email, password: hashedPassword, phone, nationalId, birthDate, role });

        user = user.toObject();
        delete user.password;

        return res.status(201).json({ message: "User created successfully", user });
    };

    login = async (req, res) => {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "Invalid credentials" });

        if (!user.isActive) return res.status(403).json({ message: "Account is deactivated" });

        const isMatch = await passwordService.verifyPassword(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = jwtService.generateToken({ _id: user._id, role: user.role });

        return res.status(200).json({ message: "Logged in successfully", token });
    };

    logout = async (req, res) => {
        return res.status(200).json({ message: "Logged out successfully" });
    };
}

module.exports = new AuthController();
