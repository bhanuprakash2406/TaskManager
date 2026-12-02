
const User = require("../models/User");
const Task = require("../models/Task");
const mongoose = require("mongoose");

// ADMIN DASHBOARD
const getDashboard = async (req, res) => {
  try {
    const [
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      totalUsers,
      lowPriorityTasks,
      mediumPriorityTasks,
      highPriorityTasks,
      recentTasks
    ] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: "pending" }),
      Task.countDocuments({ status: "in-progress" }),
      Task.countDocuments({ status: "completed" }),
      User.countDocuments({ role: "user" }),
      Task.countDocuments({ priority: "low" }),
      Task.countDocuments({ priority: "medium" }),
      Task.countDocuments({ priority: "high" }),
      Task.find()
        .populate("assignedTo", "name email")
        .populate("assignedBy", "name")
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    const completionRate = totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;
    return res.status(200).json({
      success: true,
      data: {
        statistics: {
          totalTasks,
          pendingTasks,
          inProgressTasks,
          completedTasks,
          totalUsers,
          completionRate
        },
        priorityStats: {
          low: lowPriorityTasks,
          medium: mediumPriorityTasks,
          high: highPriorityTasks
        },
        recentTasks
      }
    });

  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load admin dashboard"
    });
  }
};

// GET ALL TASKS WITH FILTERS
const getAllTasks = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      priority = "",
      assignedTo = ""
    } = req.query;

    const filter = {};

    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.title = {
        $regex: escapedSearch,
        $options: "i"
      };
    }

    if (["pending", "in-progress", "completed"].includes(status)) {
      filter.status = status;
    }

    if (["low", "medium", "high"].includes(priority)) {
      filter.priority = priority;
    }

    if (assignedTo) {
      if (!mongoose.isValidObjectId(assignedTo)) {
        return res.status(400).json({
          success: false,
          message: "Invalid assigned user ID"
        });
      }

      filter.assignedTo = assignedTo;
    }

    const [tasks, users] = await Promise.all([
      Task.find(filter)
        .populate("assignedTo", "name email")
        .populate("assignedBy", "name")
        .sort({ createdAt: -1 }),

      User.find({ role: "user" })
        .select("name email")
    ]);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: {
        tasks,
        users,
        filters: {
          search,
          status,
          priority,
          assignedTo
        }
      }
    });

  } catch (error) {
    console.error("Get all tasks error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load tasks"
    });
  }
};

// CREATE TASK
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      assignedTo,
      priority,
      dueDate
    } = req.body;

    if (
      !title?.trim() ||
      !assignedTo ||
      !priority ||
      !dueDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields"
      });
    }

    if (!["low", "medium", "high"].includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority"
      });
    }

    const parsedDueDate = new Date(dueDate);

    if (Number.isNaN(parsedDueDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date"
      });
    }

    const user = await User.findOne({
      email: assignedTo.trim().toLowerCase(),
      role: "user"
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Assigned user not found"
      });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || "",
      assignedTo: user._id,
      assignedBy: req.user._id,
      priority,
      dueDate: parsedDueDate
    });

    const populatedTask = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("assignedBy", "name");

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: populatedTask
    });

  } catch (error) {
    console.error("Create task error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create task"
    });
  }
};

// GET SINGLE TASK FOR EDITING
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const [task, users] = await Promise.all([
      Task.findById(id)
        .populate("assignedTo", "name email")
        .populate("assignedBy", "name"),
      User.find({ role: "user" }).select("name email")
    ]);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        task,
        users
      }
    });

  } catch (error) {
    console.error("Get task error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load task"
    });
  }
};

// UPDATE TASK
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      description,
      assignedTo,
      priority,
      dueDate,
      status
    } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    if (!title?.trim() || !assignedTo || !priority || !dueDate || !status) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields"
      });
    }

    if (!["low", "medium", "high"].includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority"
      });
    }

    if (!["pending", "in-progress", "completed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status"
      });
    }

    const parsedDueDate = new Date(dueDate);

    if (Number.isNaN(parsedDueDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date"
      });
    }

    const user = await User.findOne({
      email: assignedTo.trim().toLowerCase(),
      role: "user"
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Assigned user not found"
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    task.title = title.trim();
    task.description = description?.trim() || "";
    task.assignedTo = user._id;
    task.priority = priority;
    task.dueDate = parsedDueDate;
    task.status = status;

    await task.save();

    const updatedTask = await Task.findById(id)
      .populate("assignedTo", "name email")
      .populate("assignedBy", "name");

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: updatedTask
    });

  } catch (error) {
    console.error("Update task error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update task"
    });
  }
};

// DELETE TASK
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully"
    });

  } catch (error) {
    console.error("Delete task error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete task"
    });
  }
};

// GET ALL USERS
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "user" })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    const taskCounts = await Task.aggregate([
      {
        $group: {
          _id: "$assignedTo",
          totalTasks: { $sum: 1 }
        }
      }
    ]);

    const countMap = new Map(
      taskCounts.map(item => [
        item._id.toString(),
        item.totalTasks
      ])
    );

    const usersWithTaskCount = users.map(user => ({
      ...user,
      taskCount: countMap.get(user._id.toString()) || 0
    }));

    return res.status(200).json({
      success: true,
      count: usersWithTaskCount.length,
      data: usersWithTaskCount
    });

  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load users"
    });
  }
};

// DELETE USER AND ASSIGNED TASKS
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await User.findById(id);

    if (!user || user.role !== "user") {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    await Task.deleteMany({
      assignedTo: user._id
    });

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "User and assigned tasks deleted successfully"
    });

  } catch (error) {
    console.error("Delete user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete user"
    });
  }
};

module.exports = {
  getDashboard,
  getAllTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  getAllUsers,
  deleteUser
};
