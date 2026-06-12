const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { roll_number, password } = req.body;

    if (!roll_number || !password)
      return res.status(400).json({ message: 'Roll number and password are required' });

    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const exists = await User.findOne({ roll_number });
    if (exists) return res.status(400).json({ message: 'Roll number already registered' });

    const user = await User.create({ roll_number, password, role: 'user' });

    res.status(201).json({
      token: generateToken(user._id),
      user: { _id: user._id, roll_number: user.roll_number, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { roll_number, password } = req.body;

    if (!roll_number || !password)
      return res.status(400).json({ message: 'Roll number and password are required' });

    const user = await User.findOne({ roll_number });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    // Update login status
    user.isLoggedIn = true;
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    res.json({
      token: generateToken(user._id),
      user: { _id: user._id, roll_number: user.roll_number, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/logout
exports.logout = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { isLoggedIn: false });
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ user: { _id: req.user._id, roll_number: req.user.roll_number, role: req.user.role } });
};
