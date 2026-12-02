const express = require("express");
const router = express.Router();
const {
  getUserDashboard,
  getMyTasks,
  getTaskDetails,
  updateTaskStatus
} = require("../controllers/userController");

const {
  getProfile,
  updateProfile,
  changePassword
} = require("../controllers/profileController");

const {
  apiAuthMiddleware,
  apiUserMiddleware
} = require("../middleware/apiAuthMiddleware");

router.use(apiAuthMiddleware, apiUserMiddleware);

// USER DASHBOARD
router.get("/dashboard", getUserDashboard);

//GET MY TASKS
router.get("/tasks", getMyTasks);

// USER TASK DETAILS
router.get("/tasks/:id", getTaskDetails);

//UPDATE TASK STATUS
router.patch("/tasks/:id/status", updateTaskStatus);

//USER PROFILE
router.get("/profile", getProfile);

// UPDATE PROFILE
router.patch("/profile", updateProfile);

// CHANGE PASSWORD
router.patch("/change-password", changePassword);

module.exports = router;
