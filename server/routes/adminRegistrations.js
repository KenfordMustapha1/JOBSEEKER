const express = require('express');
const JobseekerRegistration = require('../models/JobseekerRegistration');
const { auth, requireAdmin } = require('../middleware/auth');
const { saveRegistrationToSheet } = require('../utils/googleSheetsHelper');
const {
  buildFilter,
  computeAnalytics,
  extractFilterOptions,
} = require('../utils/registrationAnalytics');
const { buildReport } = require('../utils/reportBuilder');

const router = express.Router();
const GOOGLE_SHEET_ID = process.env.GOOGLE_SHEET_ID;

router.use(auth, requireAdmin);

router.get('/stats', async (_req, res) => {
  try {
    const [pending, approved, denied, total] = await Promise.all([
      JobseekerRegistration.countDocuments({ status: 'pending' }),
      JobseekerRegistration.countDocuments({ status: 'approved' }),
      JobseekerRegistration.countDocuments({ status: 'denied' }),
      JobseekerRegistration.countDocuments(),
    ]);

    res.json({ pending, approved, denied, total });
  } catch (err) {
    console.error('Registration stats error:', err.message);
    res.status(500).json({ message: 'Unable to load registration statistics.' });
  }
});

router.get('/analytics', async (req, res) => {
  try {
    const filter = buildFilter(req.query);
    const [registrations, allForOptions] = await Promise.all([
      JobseekerRegistration.find(filter).sort({ createdAt: -1 }).lean(),
      JobseekerRegistration.find()
        .select('presentAddress.barangay permanentAddress.barangay')
        .lean(),
    ]);

    const analytics = computeAnalytics(registrations);
    const filterOptions = extractFilterOptions(allForOptions);

    res.json({
      analytics,
      filterOptions,
      appliedFilters: {
        status: req.query.status || 'all',
        sex: req.query.sex || 'all',
        employment: req.query.employment || 'all',
        barangay: req.query.barangay || 'all',
        from: req.query.from || '',
        to: req.query.to || '',
        search: req.query.search || '',
      },
      matchCount: registrations.length,
    });
  } catch (err) {
    console.error('Analytics error:', err.message);
    res.status(500).json({ message: 'Unable to load analytics.' });
  }
});

router.get('/report', async (req, res) => {
  try {
    const filter = buildFilter(req.query);
    const [registrations, allForOptions] = await Promise.all([
      JobseekerRegistration.find(filter).sort({ createdAt: -1 }).lean(),
      JobseekerRegistration.find()
        .select('presentAddress.barangay permanentAddress.barangay')
        .lean(),
    ]);

    const filterOptions = extractFilterOptions(allForOptions);
    const report = buildReport(req.query, registrations, filterOptions);

    res.json({ report });
  } catch (err) {
    console.error('Report error:', err.message);
    res.status(500).json({ message: 'Unable to generate report.' });
  }
});

router.get('/', async (req, res) => {
  try {
    const filter = buildFilter(req.query);

    const registrations = await JobseekerRegistration.find(filter)
      .populate('user', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    res.json({ registrations });
  } catch (err) {
    console.error('Admin list registrations error:', err.message);
    res.status(500).json({ message: 'Unable to load applications.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const registration = await JobseekerRegistration.findById(req.params.id)
      .populate('user', 'fullName email department')
      .populate('reviewedBy', 'fullName email')
      .lean();

    if (!registration) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    res.json({ registration });
  } catch (err) {
    console.error('Admin get registration error:', err.message);
    res.status(500).json({ message: 'Unable to load application.' });
  }
});

router.patch('/:id/review', async (req, res) => {
  try {
    const { status, denialReason, adminReview } = req.body;

    if (!['approved', 'denied'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or denied.' });
    }

    if (status === 'denied' && !denialReason?.trim()) {
      return res.status(400).json({ message: 'Please provide a reason for denial.' });
    }

    const registration = await JobseekerRegistration.findById(req.params.id);
    if (!registration) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (registration.status !== 'pending') {
      return res.status(400).json({ message: 'This application has already been reviewed.' });
    }

    registration.status = status;
    registration.reviewedBy = req.user._id;
    registration.reviewedAt = new Date();

    if (adminReview) {
      registration.adminReview = {
        ...(registration.adminReview?.toObject?.() || registration.adminReview),
        ...adminReview,
      };
    }

    if (status === 'denied') {
      registration.adminReview = registration.adminReview || {};
      registration.adminReview.denialReason = denialReason.trim();
    }

    await registration.save();

    // Save to Google Sheets only after admin approval/denial
    if (GOOGLE_SHEET_ID) {
      try {
        await saveRegistrationToSheet(GOOGLE_SHEET_ID, registration);
        console.log(`✓ Registration ${registration._id} saved to Google Sheets (Status: ${status})`);
      } catch (err) {
        console.error('⚠️ Failed to sync with Google Sheets:', err.message);
        // Continue - registration is still saved to database
      }
    }

    const populated = await JobseekerRegistration.findById(registration._id)
      .populate('user', 'fullName email')
      .populate('reviewedBy', 'fullName');

    res.json({
      message: status === 'approved' ? 'Application approved.' : 'Application denied.',
      registration: populated,
    });
  } catch (err) {
    console.error('Review registration error:', err.message);
    res.status(500).json({ message: 'Unable to update application.' });
  }
});

module.exports = router;
