const bcrypt = require("bcrypt");
const userModel = require("../Schema/UserSchema");
const createToken = require("../Util/SecretToken");

const getCookieOptions = (req) => {
    const host = req.hostname || req.headers.host || "";
    const isLocalhost =
        host.includes("localhost") ||
        host.startsWith("127.0.0.1") ||
        host.startsWith("[::1]");

    const isDeployedHttps =
        !isLocalhost &&
        (process.env.NODE_ENV === "production" ||
            req.secure ||
            req.headers["x-forwarded-proto"] === "https");

    return {
        httpOnly: true,
        secure: isDeployedHttps,
        sameSite: isDeployedHttps ? "none" : "lax",
        path: "/"
    };
};

const signUpController = async (req, res) => {
    try {
        const { name, email, password, confirmPassword, role } = req.body;

        if (!name || !email || !password || !confirmPassword) {
            return res.status(400).json({ success: false, message: "Input fields are missing" });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ success: false, message: "Password not matches" });
        }

        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ success: false, message: "user already exists" });
        }

        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(password, salt);

        const userData = new userModel({
            name,
            email,
            password: hashedPassword,
            role: role || "user"
        });

        const result = await userData.save();
        const token = createToken(result._id);
        const cookieOptions = getCookieOptions(req);

        if (result.role === "user") {
            res.cookie("userToken", token, cookieOptions);
        } else {
            res.cookie("sellerToken", token, cookieOptions);
        }

        return res.status(201).json({
            success: true,
            message: "User Successfully Registered",
            id: result._id,
            role: result.role
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error during sign up" });
    }
};

const loginController = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Input fields are missing" });
        }

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "This user not exists" });
        }

        const passwordMatched = await bcrypt.compare(password, user.password);
        if (!passwordMatched) {
            return res.status(401).json({ success: false, message: "Incorrect Password" });
        }

        const token = createToken(user._id);
        const cookieOptions = getCookieOptions(req);

        if (user.role === "user") {
            res.cookie("userToken", token, cookieOptions);
        } else {
            res.cookie("sellerToken", token, cookieOptions);
        }

        return res.status(200).json({
            success: true,
            message: "Successfully LogedIn",
            id: user._id,
            role: user.role
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error during login" });
    }
};

module.exports = { signUpController, loginController };