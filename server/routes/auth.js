const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  }
  next();
};

router.post(
  '/signup',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.'),
    body('email').isEmail().withMessage('A valid email address is required.'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters.'),
    body('employeeId').optional().trim(),
    body('department').optional().trim(),
  ],
  validate,
  async (req, res) => {
    try {
      const { fullName, email, password, employeeId, department } = req.body;
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }

      const user = await User.create({
        fullName,
        email,
        password,
        employeeId,
        department,
        role: 'citizen',
      });

      const token = signToken(user._id);
      res.status(201).json({
        message: 'Registration successful.',
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          department: user.department,
        },
      });
    } catch (err) {
      console.error('Signup error:', err.message);
      res.status(500).json({ message: 'Unable to complete registration.' });
    }
  }
);

router.post(
  '/signin',
  [
    body('email').isEmail().withMessage('A valid email address is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validate,
  async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      if (!user.isActive) {
        return res.status(403).json({ message: 'This account has been deactivated.' });
      }

      await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });

      const token = signToken(user._id);
      res.json({
        message: 'Signed in successfully.',
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          department: user.department,
        },
      });
    } catch (err) {
      console.error('Signin error:', err.message);
      res.status(500).json({ message: 'Unable to sign in.' });
    }
  }
);

router.get('/me', auth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
