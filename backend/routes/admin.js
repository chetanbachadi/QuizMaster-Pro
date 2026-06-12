const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getDashboard, createQuiz, getAllQuizzes, getQuizById,
  updateQuiz, deleteQuiz, getAllUsers, resetUserAttempt, deleteUserAttempt,
} = require('../controllers/adminController');

router.use(protect, adminOnly);

router.get('/dashboard', getDashboard);

// Quiz management
router.get('/quizzes', getAllQuizzes);
router.post('/quizzes', createQuiz);
router.get('/quizzes/:id', getQuizById);
router.put('/quizzes/:id', updateQuiz);
router.delete('/quizzes/:id', deleteQuiz);

// User management
router.get('/users', getAllUsers);
router.post('/users/:userId/quizzes/:quizId/reset', resetUserAttempt);
router.delete('/users/:userId/quizzes/:quizId/attempt', deleteUserAttempt);

module.exports = router;
