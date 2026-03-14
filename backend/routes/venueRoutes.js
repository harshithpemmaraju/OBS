const express = require('express');
const { createHall, getHalls, updateHall, deleteHall, createScreen, getScreens, updateScreen, deleteScreen } = require('../controllers/venueController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/halls')
    .post(protect, authorize('organizer', 'admin'), createHall)
    .get(protect, authorize('organizer', 'admin'), getHalls);

router.route('/halls/:id')
    .put(protect, authorize('organizer', 'admin'), updateHall)
    .delete(protect, authorize('organizer', 'admin'), deleteHall);

router.route('/screens')
    .post(protect, authorize('organizer', 'admin'), createScreen);

router.route('/screens/:id')
    .put(protect, authorize('organizer', 'admin'), updateScreen)
    .delete(protect, authorize('organizer', 'admin'), deleteScreen);

router.route('/screens/all/:hallId')
    .get(getScreens);

module.exports = router;
