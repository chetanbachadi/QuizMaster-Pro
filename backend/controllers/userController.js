const QuizAttempt = require('../models/QuizAttempt');
const Quiz = require('../models/Quiz');

// GET /api/user/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ isActive: true }).select('-questions.correctAnswer');
    const attempts = await QuizAttempt.find({ user: req.user._id });

    const attemptMap = {};
    attempts.forEach(a => { attemptMap[a.quiz.toString()] = a; });

    const dashboard = quizzes.map(q => ({
      quiz: q,
      attempt: attemptMap[q._id.toString()] || null,
    }));

    res.json(dashboard);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
