
const {
  generateTaskDescription,
  generateSubtasks
} = require("../services/aiService");

// Generate an AI task description
const createTaskDescription = async (req, res, next) => {
  try {
    const { title } = req.body;

    const result = await generateTaskDescription(title);

    res.status(200).json({
      success: true,
      message: "Task description generated successfully",
      description: result.description,
      provider: result.provider
    });
  } catch (error) {
    next(error);
  }
};

// Generate AI subtasks
const createSubtasks = async (req, res, next) => {
  try {
    const { title, description } = req.body;

    const result = await generateSubtasks(title, description);

    res.status(200).json({
      success: true,
      message: "Subtasks generated successfully",
      subtasks: result.subtasks,
      provider: result.provider
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTaskDescription,
  createSubtasks
};
