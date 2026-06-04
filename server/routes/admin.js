const express = require('express');
const User = require('../models/User');
const JobseekerRegistration = require('../models/JobseekerRegistration');
const { auth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(auth, requireAdmin);

router.get('/stats', async (_req, res) => {
  try {
    const [total, citizens, officials, admins, active, pendingRegistrations] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: 'citizen' }),
        User.countDocuments({ role: 'official' }),
        User.countDocuments({ role: 'admin' }),
        User.countDocuments({ isActive: true }),
        JobseekerRegistration.countDocuments({ status: 'pending' }),
      ]);

    res.json({
      total,
      citizens,
      officials,
      admins,
      active,
      inactive: total - active,
      pendingRegistrations,
    });
  } catch (err) {
    console.error('Stats error:', err.message);
    res.status(500).json({ message: 'Unable to load statistics.' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(200);

    res.json({ users });
  } catch (err) {
    console.error('Users list error:', err.message);
    res.status(500).json({ message: 'Unable to load users.' });
  }
});

router.patch('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!['citizen', 'official', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role.' });
    }

    if (req.params.id === req.user._id.toString() && role !== 'admin') {
      return res.status(400).json({ message: 'You cannot remove your own admin access.' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ message: 'Role updated.', user });
  } catch (err) {
    console.error('Role update error:', err.message);
    res.status(500).json({ message: 'Unable to update role.' });
  }
});

router.patch('/users/:id/status', async (req, res) => {
  try {
    const { isActive } = req.body;

    if (req.params.id === req.user._id.toString() && isActive === false) {
      return res.status(400).json({ message: 'You cannot deactivate your own account.' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: Boolean(isActive) },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ message: 'Account status updated.', user });
  } catch (err) {
    console.error('Status update error:', err.message);
    res.status(500).json({ message: 'Unable to update status.' });
  }
});

module.exports = router;
