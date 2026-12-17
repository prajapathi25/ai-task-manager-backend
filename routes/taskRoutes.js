
const express = require("express");
const { body, param, query } = require("express-validator");

const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
} = require("../controllers/taskController");

const priorities = ["Low", "Medium", "High"];
const statuses = ["Pending", "In Progress", "Completed"];

// All task routes require authentication.
router.use(protect);

// Reusable task ID validation.
const validateTaskId = [
  param("id")
    .matches(/^[0-9a-fA-F]{24}$/)
    .withMessage("Invalid task ID")
];

// Create task
router.post(
  "/",
  [
    body("title")
      .trim()
      .notEmpty()
      .withMessage("Task title is required")
      .isLength({ max: 150 })
      .withMessage("Task title cannot exceed 150 characters"),

    body("description")
      .optional()
      .isString()
      .withMessage("Description must be text")
      .trim()
      .isLength({ max: 2000 })
      .withMessage("Description cannot exceed 2000 characters"),

    body("priority")
      .optional()
      .isIn(priorities)
      .withMessage("Priority must be Low, Medium, or High"),

    body("status")
      .optional()
      .isIn(statuses)
      .withMessage("Invalid task status"),

    body("deadline")
      .optional({ values: "null" })
      .isISO8601()
      .withMessage("Deadline must be a valid date"),

    body("category")
      .optional()
      .isString()
      .withMessage("Category must be text")
      .trim()
      .isLength({ max: 50 })
      .withMessage("Category cannot exceed 50 characters"),

    body("subtasks")
      .optional()
      .isArray({ max: 50 })
      .withMessage("Subtasks must be an array with at most 50 items"),

    body("subtasks.*.title")
      .if(body("subtasks").exists())
      .trim()
      .notEmpty()
      .withMessage("Subtask title is required")
      .isLength({ max: 150 })
      .withMessage("Subtask title cannot exceed 150 characters"),

    body("subtasks.*.completed")
      .optional()
      .isBoolean()
      .withMessage("Subtask completed must be true or false")
  ],
  validateRequest,
  createTask
);

// Get all tasks with filtering and pagination
router.get(
  "/",
  [
    query("status")
      .optional()
      .isIn(statuses)
      .withMessage("Invalid status filter"),

    query("priority")
      .optional()
      .isIn(priorities)
      .withMessage("Invalid priority filter"),

    query("category")
      .optional()
      .isString()
      .isLength({ max: 50 })
      .withMessage("Category filter cannot exceed 50 characters"),

    query("search")
      .optional()
      .isString()
      .isLength({ max: 100 })
      .withMessage("Search cannot exceed 100 characters"),

    // Pagination validation
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be a positive integer"),

    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100")
  ],
  validateRequest,
  getTasks
);

// Get a single task
router.get(
  "/:id",
  validateTaskId,
  validateRequest,
  getTaskById
);

// Update task
router.put(
  "/:id",
  [
    ...validateTaskId,

    body("title")
      .optional()
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Task title cannot be empty")
      .isLength({ max: 150 })
      .withMessage("Task title cannot exceed 150 characters"),

    body("description")
      .optional()
      .isString()
      .trim()
      .isLength({ max: 2000 })
      .withMessage("Description cannot exceed 2000 characters"),

    body("priority")
      .optional()
      .isIn(priorities)
      .withMessage("Priority must be Low, Medium, or High"),

    body("status")
      .optional()
      .isIn(statuses)
      .withMessage("Invalid task status"),

    body("deadline")
      .optional({ values: "null" })
      .isISO8601()
      .withMessage("Deadline must be a valid date"),

    body("category")
      .optional()
      .isString()
      .trim()
      .isLength({ max: 50 })
      .withMessage("Category cannot exceed 50 characters"),

    body("subtasks")
      .optional()
      .isArray({ max: 50 })
      .withMessage("Subtasks must be an array with at most 50 items"),

    body("subtasks.*.title")
      .if(body("subtasks").exists())
      .trim()
      .notEmpty()
      .withMessage("Subtask title is required")
      .isLength({ max: 150 })
      .withMessage("Subtask title cannot exceed 150 characters"),

    body("subtasks.*.completed")
      .optional()
      .isBoolean()
      .withMessage("Subtask completed must be true or false")
  ],
  validateRequest,
  updateTask
);

// Delete task
router.delete(
  "/:id",
  validateTaskId,
  validateRequest,
  deleteTask
);

module.exports = router;
