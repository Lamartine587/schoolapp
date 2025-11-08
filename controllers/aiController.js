const { GoogleGenerativeAI } = require('@google/generative-ai');
const ErrorResponse = require('../utils/errorResponse');
const User = require('../models/User');

// Initialize Gemini AI (will work when you add your API key)
const genAI = process.env.GEMINI_API_KEY 
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

// @desc    Get AI tutor assistance
// @route   POST /api/v1/ai/tutor
// @access  Private
exports.aiTutor = async (req, res, next) => {
  try {
    const { question, subject, topic, context } = req.body;
    const user = await User.findById(req.user.id);

    if (!genAI) {
      return res.status(200).json({
        success: true,
        data: {
          response: "AI tutor is currently being set up. Please check back soon!",
          note: "Add your GEMINI_API_KEY to .env to enable AI features"
        }
      });
    }

    const model = genAI.getGenerativeModel({ 
      model: "gemini-pro",
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      }
    });

    const prompt = `
      You are an AI tutor for Kenyan high school students studying ${subject || 'science subjects'}.
      Student: ${user.name}, ${user.profile.grade}
      Learning Style: ${user.aiPreferences.learningStyle}
      Difficulty Level: ${user.aiPreferences.difficultyLevel}
      
      Question: ${question}
      Context: ${context || 'General knowledge'}
      Topic: ${topic || 'Not specified'}
      
      Please provide a clear, helpful explanation with examples relevant to Kenyan students.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    res.status(200).json({
      success: true,
      data: {
        response: text
      }
    });
  } catch (error) {
    // If AI service fails, return a friendly message
    res.status(200).json({
      success: true,
      data: {
        response: "I'm having trouble connecting to the AI service right now. Please try again later or contact support if the issue persists.",
        error: "AI service temporarily unavailable"
      }
    });
  }
};

// @desc    Generate personalized study plan
// @route   POST /api/v1/ai/study-plan
// @access  Private
exports.generateStudyPlan = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!genAI) {
      return res.status(200).json({
        success: true,
        data: {
          studyPlan: "Study plan generation is currently being set up. In the meantime, focus on practicing past papers and reviewing your weak topics regularly.",
          note: "Add your GEMINI_API_KEY to .env to enable AI features"
        }
      });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
      Create a personalized weekly study plan for a Kenyan high school student.
      
      Student Profile:
      - Name: ${user.name}
      - Grade: ${user.profile.grade}
      - Subjects: ${user.subjects.join(', ')}
      - Learning Style: ${user.aiPreferences.learningStyle}
      
      Generate a 7-day study plan that balances all subjects and includes breaks.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;

    res.status(200).json({
      success: true,
      data: {
        studyPlan: response.text(),
        generatedAt: new Date()
      }
    });
  } catch (error) {
    res.status(200).json({
      success: true,
      data: {
        studyPlan: "Unable to generate study plan at the moment. Here's a general tip: Create a consistent study schedule, focus on one subject at a time, and take regular breaks to maintain focus.",
        error: "AI service temporarily unavailable"
      }
    });
  }
};

// @desc    Explain complex concept
// @route   POST /api/v1/ai/explain
// @access  Private
exports.explainConcept = async (req, res, next) => {
  try {
    const { concept, subject, gradeLevel } = req.body;
    const user = await User.findById(req.user.id);

    if (!genAI) {
      return res.status(200).json({
        success: true,
        data: {
          explanation: `Concept explanation service is being set up. For now, try searching for "${concept}" in your textbook or ask your teacher for help.`,
          note: "Add your GEMINI_API_KEY to .env to enable AI features"
        }
      });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
      Explain the following concept to a ${gradeLevel || user.profile.grade} Kenyan student:
      Concept: ${concept}
      Subject: ${subject}
      
      Use simple, clear language with Kenyan context examples.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;

    res.status(200).json({
      success: true,
      data: {
        explanation: response.text(),
        concept,
        subject
      }
    });
  } catch (error) {
    res.status(200).json({
      success: true,
      data: {
        explanation: "I'm unable to explain this concept right now. Please try your textbook, class notes, or ask your teacher for assistance.",
        error: "AI service temporarily unavailable"
      }
    });
  }
};