const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getQuizzes, getQuizForAttempt, startQuiz, submitQuiz, getQuizResult,
} = require('../controllers/quizController');

router.use(protect);

router.get('/', getQuizzes);
router.get('/:id', getQuizForAttempt);
router.post('/:id/start', startQuiz);
router.post('/:id/submit', submitQuiz);
router.get('/:id/result', getQuizResult);

module.exports = router;
