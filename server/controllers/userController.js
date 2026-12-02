
const User = require("../models/User");
const Task = require("../models/Task");
const mongoose = require("mongoose");

// USER DASHBOARD
const getUserDashboard = async (req, res) => {
  try {
    const tasks = await Task.find({
      assignedTo: req.user._id
    }).sort({ createdAt: -1 });

    const statistics = {
      total: tasks.length,
      pending: tasks.filter(
        task => task.status === "pending"
      ).length,
      inProgress: tasks.filter(
        task => task.status === "in-progress"
      ).length,
      completed: tasks.filter(
        task => task.status === "completed"
      ).length
    };

    return res.status(200).json({
      success: true,
      data: {
        statistics,
        tasks
      }
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard"
    });
  }
};

// GET MY TASKS
const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      assignedTo: req.user._id
    })
      .populate("assignedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to load tasks"
    });
  }
};

// GET SINGLE TASK
const getTaskDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const task = await Task.findOne({
      _id: id,
      assignedTo: req.user._id
    })
      .populate("assignedBy", "name email")
      .populate("assignedTo", "name email");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: task
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to load task details"
    });
  }
};

// UPDATE TASK STATUS
const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const allowedStatuses = [
      "pending",
      "in-progress",
      "completed"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status"
      });
    }

    const task = await Task.findOneAndUpdate(
      {
        _id: id,
        assignedTo: req.user._id
      },
      {
        $set: { status }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found or unauthorized"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task status updated",
      data: task
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to update task status"
    });
  }
};

module.exports = {
  getUserDashboard,
  getMyTasks,
  getTaskDetails,
  updateTaskStatus
};
