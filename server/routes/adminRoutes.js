const express = require("express");
const router = express.Router();

const {
    getDashboard,
    getAllTasks,
    createTask,
    getTaskById,
    updateTask,
    deleteTask,
    getAllUsers,
    deleteUser
} = require("../controllers/adminController");

const {
    apiAuthMiddleware,
    apiAdminMiddleware
} = require("../middleware/apiAuthMiddleware");

router.use(apiAuthMiddleware, apiAdminMiddleware);

router.get("/dashboard", getDashboard);

router.get("/tasks", getAllTasks);

router.post("/tasks", createTask);

router.get("/tasks/:id", getTaskById);

router.put("/tasks/:id", updateTask);

router.delete("/tasks/:id", deleteTask);

router.get("/users", getAllUsers);

router.delete("/users/:id", deleteUser);

module.exports = router;
