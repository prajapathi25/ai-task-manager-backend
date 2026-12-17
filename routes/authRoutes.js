
const express = require("express");
const { body } = require("express-validator");

const {
  register,
  login
} = require("../controllers/authController");

const router = express.Router();

const validateRequest = require("../middleware/validateRequest");

const registerValidation = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),

  body("email")
    .isEmail()
    .withMessage("Enter a valid email address"),

  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters")
];

const loginValidation = [
  body("email")
    .isEmail()
    .withMessage("Enter a valid email address"),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
];

router.post("/register", registerValidation, validateRequest, register);
router.post("/login", loginValidation, validateRequest, login);

module.exports = router;
