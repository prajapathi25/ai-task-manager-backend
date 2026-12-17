
const express = require("express");
const { body } = require("express-validator");

const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const {
  createTaskDescription,
  createSubtasks
} = require("../controllers/aiController");

// All AI routes require authentication.
router.use(protect);

// Generate task description
router.post(
  "/generate-description",
  [
    body("title")
      .trim()
      .notEmpty()
      .withMessage("Task title is required")
      .isLength({ max: 150 })
      .withMessage("Task title cannot exceed 150 characters")
  ],
  validateRequest,
  createTaskDescription
);

// Generate subtasks
router.post(
  "/generate-subtasks",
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
      .withMessage("Description cannot exceed 2000 characters")
  ],
  validateRequest,
  createSubtasks
);

module.exports = router;
