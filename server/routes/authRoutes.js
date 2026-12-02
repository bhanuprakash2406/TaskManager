const express = require("express");
const router = express.Router();

const {
    registerPage,
    loginPage,
    logoutPage,
    getMe
} = require("../controllers/authController");
const { apiAuthMiddleware } = require("../middleware/apiAuthMiddleware");

router.post("/register", registerPage);
router.post("/login", loginPage);
router.post("/logout", logoutPage); 
router.get("/me", apiAuthMiddleware, getMe);


module.exports = router;
