const User = require('../models/User');

exports.seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ roll_number: '1001' });
    if (!adminExists) {
      await User.create({
        roll_number: '1001',
        password: 'admin@1001',
        role: 'admin',
      });
      console.log('✅ Default admin created (roll: 1001, pass: admin@1001)');
    }
  } catch (err) {
    console.error('Seed admin error:', err.message);
  }
};
