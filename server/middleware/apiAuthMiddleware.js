const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Check user login
const apiAuthMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please login first"
      });
    }

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Check user in database
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      res.clearCookie("token");
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    // Store user information
    req.user = user;
    res.locals.currentUser = user;
    next();

  } catch (error) {
    res.clearCookie("token");

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};

// Admin authorization
const apiAdminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required"
    });
  }
  next();
};

// User authorization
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
