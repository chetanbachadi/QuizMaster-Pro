const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getDashboard } = require('../controllers/userController');

router.use(protect);
router.get('/dashboard', getDashboard);

module.exports = router;
