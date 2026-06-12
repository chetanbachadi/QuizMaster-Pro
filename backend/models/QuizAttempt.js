const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId },
  selectedOption: { type: Number }, // null if skipped
  isCorrect: { type: Boolean, default: false },
  marksAwarded: { type: Number, default: 0 },
});

const quizAttemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  answers: [answerSchema],
  score: { type: Number, default: 0 },
  totalMarks: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  timeTaken: { type: Number, default: 0 }, // seconds
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'timed-out'],
    default: 'in-progress',
  },
  startedAt: { type: Date, default: Date.now },
  submittedAt: { type: Date },
  isResetAllowed: { type: Boolean, default: false }, // admin can re-enable
}, { timestamps: true });

// Unique constraint: one attempt per user per quiz
quizAttemptSchema.index({ user: 1, quiz: 1 });

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
