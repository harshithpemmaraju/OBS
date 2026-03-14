const express = require('express');
const { getAdminStats, getOrganizerStats } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/admin', protect, authorize('admin'), getAdminStats);
router.get('/organizer', protect, authorize('organizer'), getOrganizerStats);

module.exports = router;
