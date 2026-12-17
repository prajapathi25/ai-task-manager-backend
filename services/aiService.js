
const getGeminiClient = async () => {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }

  const { GoogleGenAI } = await import("@google/genai");

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  });
};

// Generate text using Gemini.
const generateWithGemini = async (prompt) => {
  const ai = await getGeminiClient();

  if (!ai) {
    return null;
  }

  const response = await ai.interactions.create({
    model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
    input: prompt
  });

  return response.output_text?.trim() || null;
};

// Generate a task description.
const generateTaskDescription = async (title) => {
  try {
    const prompt = `
      Write a clear and useful task description for this task:

      Task title: ${title}

      Requirements:
      - Use 2 to 4 sentences.
      - Explain the objective and expected outcome.
      - Keep the language simple and professional.
      - Return only the description.
    `;

    const description = await generateWithGemini(prompt);

    if (description) {
      return {
        description,
        provider: "gemini"
      };
    }
  } catch (error) {
    console.error("Gemini description generation failed:", error.message);
  }

  return {
    description: `Complete the task "${title}" by planning the required steps, carrying out the work, and reviewing the final result.`,
    provider: "mock"
  };
};

// Generate subtasks.
const generateSubtasks = async (title, description = "") => {
  try {
    const prompt = `
      Generate 3 to 5 practical subtasks for this task.

      Task title: ${title}
      Task description: ${description || "No description provided."}

      Return ONLY a valid JSON array of strings.
      Example:
      ["Plan the work", "Complete the main task", "Review the result"]

      Do not include Markdown or explanations.
    `;

    const response = await generateWithGemini(prompt);

    if (response) {
      const jsonMatch = response.match(/\[[\s\S]*\]/);

      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);

        if (
          Array.isArray(parsed) &&
          parsed.length > 0 &&
          parsed.every(
            (item) => typeof item === "string" && item.trim().length > 0
          )
        ) {
          return {
            subtasks: parsed.map((item) => ({
              title: item.trim(),
              completed: false
            })),
            provider: "gemini"
          };
        }
      }
    }
  } catch (error) {
    console.error("Gemini subtask generation failed:", error.message);
  }

  return {
    subtasks: [
      {
        title: "Plan the required work",
        completed: false
      },
      {
        title: "Complete the main task",
        completed: false
      },
      {
        title: "Review and verify the result",
        completed: false
      }
    ],
    provider: "mock"
  };
};

module.exports = {
  generateTaskDescription,
  generateSubtasks
};
