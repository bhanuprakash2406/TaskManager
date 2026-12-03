
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const cookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/"
};

const apiAuthMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            res.clearCookie("token", cookieOptions);

            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        req.user = user;
        res.locals.currentUser = user;

        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError"
        ) {
            res.clearCookie("token", cookieOptions);
        }

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

const apiAdminMiddleware = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Admin access required"
        });
    }

    next();
};

const apiUserMiddleware = (req, res, next) => {
    if (!req.user || req.user.role !== "user") {
        return res.status(403).json({
            success: false,
            message: "User access required"
        });
    }

    next();
};

module.exports = {
    apiAuthMiddleware,
    apiAdminMiddleware,
    apiUserMiddleware
};
