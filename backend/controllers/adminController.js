const User = require('../models/User');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');

// ─── DASHBOARD ANALYTICS ────────────────────────────────────────────────────

exports.getDashboard = async (req, res) => {
  try {
    const [totalUsers, totalQuizzes, totalAttempts, activeUsers] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Quiz.countDocuments(),
      QuizAttempt.countDocuments({ status: 'completed' }),
      User.countDocuments({ isLoggedIn: true, role: 'user' }),
    ]);

    const attempts = await QuizAttempt.find({ status: 'completed' });
    const avgScore = attempts.length
      ? attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length
      : 0;
    const highestScore = attempts.length
      ? Math.max(...attempts.map(a => a.percentage))
      : 0;

    const usersAttempted = new Set(attempts.map(a => a.user.toString())).size;

    // Quiz-wise stats
    const quizzes = await Quiz.find().select('title totalMarks');
    const quizStats = await Promise.all(quizzes.map(async (q) => {
      const qAttempts = attempts.filter(a => a.quiz.toString() === q._id.toString());
      return {
        quizId: q._id,
        title: q.title,
        attempts: qAttempts.length,
        avgScore: qAttempts.length
          ? Math.round(qAttempts.reduce((s, a) => s + a.percentage, 0) / qAttempts.length)
          : 0,
        avgTime: qAttempts.length
          ? Math.round(qAttempts.reduce((s, a) => s + a.timeTaken, 0) / qAttempts.length)
          : 0,
      };
    }));

    res.json({
      totalUsers,
      totalQuizzes,
      totalAttempts,
      activeUsers,
      usersAttempted,
      usersNotAttempted: totalUsers - usersAttempted,
      avgScore: Math.round(avgScore * 100) / 100,
      highestScore: Math.round(highestScore * 100) / 100,
      quizStats,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── QUIZ MANAGEMENT ────────────────────────────────────────────────────────

exports.createQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(quiz);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find().populate('createdBy', 'roll_number');
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteQuiz = async (req, res) => {
  try {
    await Quiz.findByIdAndDelete(req.params.id);
    await QuizAttempt.deleteMany({ quiz: req.params.id });
    res.json({ message: 'Quiz deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── USER MANAGEMENT ────────────────────────────────────────────────────────

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password');
    const attempts = await QuizAttempt.find({ status: 'completed' }).populate('quiz', 'title totalMarks');

    const usersWithAttempts = users.map(u => ({
      ...u.toObject(),
      attempts: attempts.filter(a => a.user.toString() === u._id.toString()),
    }));

    res.json(usersWithAttempts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.resetUserAttempt = async (req, res) => {
  try {
    const { userId, quizId } = req.params;
    const attempt = await QuizAttempt.findOneAndUpdate(
      { user: userId, quiz: quizId },
      { isResetAllowed: true, status: 'completed' },
      { new: true }
    );
    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
    res.json({ message: 'Attempt reset allowed', attempt });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteUserAttempt = async (req, res) => {
  try {
    const { userId, quizId } = req.params;
    await QuizAttempt.findOneAndDelete({ user: userId, quiz: quizId });
    res.json({ message: 'Attempt deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
