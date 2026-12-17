
const Task = require("../models/Task");

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    const [
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      overdueTasks,
      highPriorityTasks,
      mediumPriorityTasks,
      lowPriorityTasks
    ] = await Promise.all([
      Task.countDocuments({ user: userId }),

      Task.countDocuments({
        user: userId,
        status: "Pending"
      }),

      Task.countDocuments({
        user: userId,
        status: "In Progress"
      }),

      Task.countDocuments({
        user: userId,
        status: "Completed"
      }),

      Task.countDocuments({
        user: userId,
        status: { $ne: "Completed" },
        deadline: { $lt: now }
      }),

      Task.countDocuments({
        user: userId,
        priority: "High"
      }),

      Task.countDocuments({
        user: userId,
        priority: "Medium"
      }),

      Task.countDocuments({
        user: userId,
        priority: "Low"
      })
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
        overdueTasks,
        priority: {
          high: highPriorityTasks,
          medium: mediumPriorityTasks,
          low: lowPriorityTasks
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats
};
