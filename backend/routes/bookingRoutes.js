const express = require('express');
const { getShowSeats, lockSeats, getBookingDetails, confirmBooking, getUserBookings, getTicket, createRazorpayOrder, cancelBooking } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/show/:showId', getShowSeats);
router.post('/lock', protect, lockSeats);
router.get('/my', protect, getUserBookings);
router.post('/create-order', protect, createRazorpayOrder);
router.route('/:id')
    .get(protect, getBookingDetails)
    .delete(protect, cancelBooking);
router.post('/confirm', protect, confirmBooking);
router.get('/ticket/:id', protect, getTicket);

module.exports = router;
