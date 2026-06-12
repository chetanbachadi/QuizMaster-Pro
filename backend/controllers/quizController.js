const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');

// GET /api/quiz - Get all active quizzes (for users)
exports.getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ isActive: true }).select('-questions.correctAnswer');
    
    // Attach attempt status for current user
    const attempts = await QuizAttempt.find({ user: req.user._id });
    const attemptMap = {};
    attempts.forEach(a => { attemptMap[a.quiz.toString()] = a; });

    const quizzesWithStatus = quizzes.map(q => ({
      ...q.toObject(),
      attemptStatus: attemptMap[q._id.toString()] || null,
    }));

    res.json(quizzesWithStatus);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/quiz/:id - Get quiz to attempt
exports.getQuizForAttempt = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz || !quiz.isActive) return res.status(404).json({ message: 'Quiz not found' });

    // Check if already attempted
    const existing = await QuizAttempt.findOne({ user: req.user._id, quiz: quiz._id });
    if (existing && existing.status === 'completed' && !existing.isResetAllowed) {
      return res.status(403).json({ message: 'You have already attempted this quiz' });
    }

    // Return quiz without correct answers
    const quizObj = quiz.toObject();
    quizObj.questions = quizObj.questions.map(({ correctAnswer, ...q }) => q);
    res.json(quizObj);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/quiz/:id/start - Start a quiz attempt
exports.startQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz || !quiz.isActive) return res.status(404).json({ message: 'Quiz not found' });

    // Remove existing reset-allowed attempt if any
    const existing = await QuizAttempt.findOne({ user: req.user._id, quiz: quiz._id });
    if (existing) {
      if (existing.status === 'completed' && !existing.isResetAllowed) {
        return res.status(403).json({ message: 'Already attempted' });
      }
      await QuizAttempt.deleteOne({ _id: existing._id });
    }

    const attempt = await QuizAttempt.create({
      user: req.user._id,
      quiz: quiz._id,
      totalMarks: quiz.totalMarks,
      startedAt: new Date(),
    });

    res.status(201).json({ attemptId: attempt._id, startedAt: attempt.startedAt });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/quiz/:id/submit - Submit quiz answers
exports.submitQuiz = async (req, res) => {
  try {
    const { answers, timeTaken, attemptId } = req.body;
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const attempt = await QuizAttempt.findOne({ _id: attemptId, user: req.user._id });
    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
    if (attempt.status === 'completed') return res.status(400).json({ message: 'Already submitted' });

    // Grade answers
    let score = 0;
    const gradedAnswers = quiz.questions.map((q, idx) => {
      const selected = answers[idx] !== undefined ? answers[idx] : null;
      const isCorrect = selected !== null && selected === q.correctAnswer;
      const marksAwarded = isCorrect ? q.marks : 0;
      score += marksAwarded;
      return {
        questionId: q._id,
        selectedOption: selected,
        isCorrect,
        marksAwarded,
      };
    });

    const percentage = quiz.totalMarks > 0 ? (score / quiz.totalMarks) * 100 : 0;

    attempt.answers = gradedAnswers;
    attempt.score = score;
    attempt.totalMarks = quiz.totalMarks;
    attempt.percentage = Math.round(percentage * 100) / 100;
    attempt.timeTaken = timeTaken || 0;
    attempt.status = 'completed';
    attempt.submittedAt = new Date();
    attempt.isResetAllowed = false;
    await attempt.save();

    // Return with correct answers for review
    const result = {
      score,
      totalMarks: quiz.totalMarks,
      percentage: attempt.percentage,
      timeTaken: attempt.timeTaken,
      questions: quiz.questions.map((q, idx) => ({
        ...q.toObject(),
        selectedOption: gradedAnswers[idx].selectedOption,
        isCorrect: gradedAnswers[idx].isCorrect,
      })),
    };

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/quiz/:id/result - Get quiz result
exports.getQuizResult = async (req, res) => {
  try {
    const attempt = await QuizAttempt.findOne({
      user: req.user._id,
      quiz: req.params.id,
      status: 'completed',
    });
    if (!attempt) return res.status(404).json({ message: 'No completed attempt found' });

    const quiz = await Quiz.findById(req.params.id);
    const result = {
      score: attempt.score,
      totalMarks: attempt.totalMarks,
      percentage: attempt.percentage,
      timeTaken: attempt.timeTaken,
      submittedAt: attempt.submittedAt,
      questions: quiz.questions.map((q, idx) => ({
        ...q.toObject(),
        selectedOption: attempt.answers[idx]?.selectedOption,
        isCorrect: attempt.answers[idx]?.isCorrect,
      })),
    };

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
