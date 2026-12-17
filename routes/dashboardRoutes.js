
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getDashboardStats
} = require("../controllers/dashboardController");

// All dashboard routes require authentication
router.use(protect);

// GET /api/dashboard/stats
router.get("/stats", getDashboardStats);

module.exports = router;
