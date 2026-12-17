
const Task = require("../models/Task");

// Validate MongoDB ObjectId
const isValidTaskId = (id) => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

// Escape special regex characters in search input
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Supported sorting options
const sortOptions = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  deadline_asc: { deadline: 1, createdAt: -1 },
  deadline_desc: { deadline: -1, createdAt: -1 },
  priority_desc: { priorityRank: -1, createdAt: -1 },
  priority_asc: { priorityRank: 1, createdAt: -1 },
  title_asc: { title: 1, createdAt: -1 },
  title_desc: { title: -1, createdAt: -1 }
};

// @desc Create a new task
// @route POST /api/tasks
// @access Private
const createTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      priority,
      status,
      deadline,
      category,
      subtasks
    } = req.body || {};

    // Enforce maximum 50 subtasks
    if (
      subtasks !== undefined &&
      (!Array.isArray(subtasks) || subtasks.length > 50)
    ) {
      return res.status(400).json({
        success: false,
        message: "Subtasks must be an array with at most 50 items"
      });
    }

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      priority,
      status,
      deadline,
      category,
      subtasks
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all tasks belonging to logged-in user
// @route GET /api/tasks
// @access Private
const getTasks = async (req, res, next) => {
  try {
    const filter = {
      user: req.user._id
    };

    // Status filter
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // Priority filter
    if (req.query.priority) {
      filter.priority = req.query.priority;
    }

    // Category filter
    if (req.query.category) {
      filter.category = req.query.category;
    }

    // Search filter
    if (req.query.search) {
      const safeSearch = escapeRegex(req.query.search.trim());

      filter.title = {
        $regex: safeSearch,
        $options: "i"
      };
    }

    // Pagination
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    // Sorting
    const sortBy = req.query.sortBy || "newest";
    const sort = sortOptions[sortBy];

    if (!sort) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort option",
        allowedSortOptions: Object.keys(sortOptions)
      });
    }

    // Build aggregation pipeline
    const pipeline = [
      {
        $match: filter
      }
    ];

    // Add custom priority ranking
    if (
      sortBy === "priority_desc" ||
      sortBy === "priority_asc"
    ) {
      pipeline.push({
        $addFields: {
          priorityRank: {
            $switch: {
              branches: [
                {
                  case: { $eq: ["$priority", "High"] },
                  then: 3
                },
                {
                  case: { $eq: ["$priority", "Medium"] },
                  then: 2
                },
                {
                  case: { $eq: ["$priority", "Low"] },
                  then: 1
                }
              ],
              default: 0
            }
          }
        }
      });
    }

    // Ensure tasks without deadlines appear last
    if (
      sortBy === "deadline_asc" ||
      sortBy === "deadline_desc"
    ) {
      pipeline.push({
        $addFields: {
          deadlineMissing: {
            $cond: [
              {
                $or: [
                  { $eq: ["$deadline", null] },
                  { $not: ["$deadline"] }
                ]
              },
              1,
              0
            ]
          }
        }
      });
    }

    // Sorting stage
    if (
      sortBy === "deadline_asc" ||
      sortBy === "deadline_desc"
    ) {
      pipeline.push({
        $sort: {
          deadlineMissing: 1,
          deadline: sortBy === "deadline_asc" ? 1 : -1,
          createdAt: -1
        }
      });
    } else {
      pipeline.push({
        $sort: sort
      });
    }

    // Pagination stages
    pipeline.push(
      { $skip: skip },
      { $limit: limit }
    );

    // Remove temporary fields
    pipeline.push({
      $project: {
        priorityRank: 0,
        deadlineMissing: 0
      }
    });

    // Fetch tasks and total count
    const [tasks, totalTasks] = await Promise.all([
      Task.aggregate(pipeline),
      Task.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      totalTasks,
      page,
      totalPages: Math.ceil(totalTasks / limit),
      sortBy,
      tasks
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get one task
// @route GET /api/tasks/:id
// @access Private
const getTaskById = async (req, res, next) => {
  try {
    if (!isValidTaskId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    return res.status(200).json({
      success: true,
      task
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update a task
// @route PUT /api/tasks/:id
// @access Private
const updateTask = async (req, res, next) => {
  try {
    // Validate task ID
    if (!isValidTaskId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    // Check ownership BEFORE processing update fields
    const existingTask = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    const allowedFields = [
      "title",
      "description",
      "priority",
      "status",
      "deadline",
      "category",
      "subtasks"
    ];

    // Safely handle missing request body
    const requestBody = req.body || {};
    const updates = {};

    allowedFields.forEach((field) => {
      if (requestBody[field] !== undefined) {
        updates[field] = requestBody[field];
      }
    });

    // Enforce maximum 50 subtasks
    if (
      updates.subtasks !== undefined &&
      (!Array.isArray(updates.subtasks) ||
        updates.subtasks.length > 50)
    ) {
      return res.status(400).json({
        success: false,
        message: "Subtasks must be an array with at most 50 items"
      });
    }

    // Prevent empty updates
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one valid field to update"
      });
    }

    // Update only the authenticated user's task
    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id
      },
      {
        $set: updates
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete a task
// @route DELETE /api/tasks/:id
// @access Private
const deleteTask = async (req, res, next) => {
  try {
    if (!isValidTaskId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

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
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
};
