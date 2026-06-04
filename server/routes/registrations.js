const express = require('express');
const { body, validationResult } = require('express-validator');
const JobseekerRegistration = require('../models/JobseekerRegistration');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/mine', async (req, res) => {
  try {
    const registrations = await JobseekerRegistration.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('-__v')
      .lean();

    res.json({ registrations });
  } catch (err) {
    console.error('List registrations error:', err.message);
    res.status(500).json({ message: 'Unable to load your applications.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const reg = await JobseekerRegistration.findById(req.params.id)
      .populate('user', 'fullName email')
      .populate('reviewedBy', 'fullName')
      .lean();

    if (!reg) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    const ownerId = (reg.user?._id || reg.user)?.toString();
    if (ownerId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json({ registration: reg });
  } catch (err) {
    console.error('Get registration error:', err.message);
    res.status(500).json({ message: 'Unable to load application.' });
  }
});

router.post(
  '/',
  [
    body('personal.surname').trim().notEmpty().withMessage('Surname is required.'),
    body('personal.firstName').trim().notEmpty().withMessage('First name is required.'),
    body('personal.dateOfBirth').notEmpty().withMessage('Date of birth is required.'),
    body('personal.sex').isIn(['male', 'female']).withMessage('Sex is required.'),
    body('personal.civilStatus')
      .isIn(['single', 'married', 'widow'])
      .withMessage('Civil status is required.'),
    body('personal.contactNumbers').trim().notEmpty().withMessage('Contact number is required.'),
    body('personal.email').isEmail().withMessage('Valid email is required.'),
    body('employment.status')
      .isIn(['employed', 'unemployed'])
      .withMessage('Employment status is required.'),
    body('certification.agreed')
      .custom((v) => v === true || v === 'true')
      .withMessage('You must agree to the certification statement.'),
    body('certification.signatureName')
      .trim()
      .notEmpty()
      .withMessage('Signature (printed name) is required.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }

    try {
      const pending = await JobseekerRegistration.findOne({
        user: req.user._id,
        status: 'pending',
      });

      if (pending) {
        return res.status(400).json({
          message:
            'You already have a pending application. Please wait for admin review before submitting again.',
        });
      }

      const registration = await JobseekerRegistration.create({
        ...req.body,
        user: req.user._id,
        status: 'pending',
        certification: {
          ...req.body.certification,
          date: req.body.certification?.date || new Date().toISOString().slice(0, 10),
        },
      });

      res.status(201).json({
        message: 'Your DOLE jobseeker registration was submitted successfully.',
        registration,
      });
    } catch (err) {
      console.error('Submit registration error:', err.message);
      res.status(500).json({ message: 'Unable to submit application.' });
    }
  }
);

module.exports = router;
