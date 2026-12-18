
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const aiRoutes = require("./routes/aiRoutes");

const errorHandler = require("./middleware/errorHandler");

const app = express();

// ========================================
// SECURITY HEADERS
// ========================================

app.use(helmet());

// ========================================
// CORS CONFIGURATION
// ========================================

const allowedOrigins = [
  "https://ai-task-manager-frontend-alpha.vercel.app",
  "https://ai-task-manager-frontend-git-main-prajapathi.vercel.app",
  "https://ai-task-manager-frontend-5avltu93w-prajapathi.vercel.app",
  "http://localhost:5173"
];

// Add additional frontend origins from Render environment variables.
if (process.env.CLIENT_URL) {
  process.env.CLIENT_URL.split(",").forEach((origin) => {
    const trimmedOrigin = origin.trim();

    if (trimmedOrigin && !allowedOrigins.includes(trimmedOrigin)) {
      allowedOrigins.push(trimmedOrigin);
    }
  });
}

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.error("CORS blocked origin:", origin);

    return callback(new Error("Origin not allowed by CORS"));
  },

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

  allowedHeaders: ["Content-Type", "Authorization"],

  credentials: true,
  optionsSuccessStatus: 204
};

// CORS must run before API routes.
app.use(cors(corsOptions));

// ========================================
// REQUEST BODY PARSING
// ========================================

app.use(express.json({ limit: "10kb" }));

// ========================================
// RATE LIMITING
// ========================================

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later."
  }
});

// ========================================
// HEALTH CHECK
// ========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SyncSaS AI Task Manager API is running!"
  });
});

// ========================================
// API RATE LIMITING
// ========================================

app.use("/api", apiLimiter);

// ========================================
// API ROUTES
// ========================================

// Authentication
app.use("/api/auth", authLimiter, authRoutes);

// Tasks
app.use("/api/tasks", taskRoutes);

// Dashboard
app.use("/api/dashboard", dashboardRoutes);

// AI
app.use("/api/ai", aiRoutes);

// ========================================
// 404 HANDLER
// ========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`
  });
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use(errorHandler);

// ========================================
// START SERVER
// ========================================

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from environment variables");
    }

    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Allowed CORS origins:", allowedOrigins);
      console.log("Authentication endpoint: /api/auth/login");
      console.log("Registration endpoint: /api/auth/register");
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
