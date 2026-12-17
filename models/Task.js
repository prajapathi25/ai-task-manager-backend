
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: 150
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium"
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending"
    },

    deadline: {
      type: Date,
      default: null
    },

    category: {
      type: String,
      trim: true,
      default: "General",
      maxlength: 50
    },

    subtasks: {
      type: [
        {
          title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
          },

          completed: {
            type: Boolean,
            default: false
          }
        }
      ],
      default: [],
      validate: {
        validator: function (subtasks) {
          return subtasks.length <= 50;
        },
        message: "A task cannot have more than 50 subtasks"
      }
    }
  },
  {
    timestamps: true
  }
);

// Indexes to improve common task queries
taskSchema.index({ user: 1, createdAt: -1 });
taskSchema.index({ user: 1, priority: 1 });
taskSchema.index({ user: 1, deadline: 1 });
taskSchema.index({ user: 1, status: 1 });

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
