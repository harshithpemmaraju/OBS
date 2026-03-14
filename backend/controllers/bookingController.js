const Booking = require('../models/Booking');
const Show = require('../models/Show');
const User = require('../models/User');
const QRCode = require('qrcode');
const mongoose = require('mongoose');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @desc    Get seats for a show (Existing)
const getShowSeats = async (req, res) => {
    try {
        const show = await Show.findById(req.params.showId);
        if (!show) return res.status(404).json({ message: 'Show not found' });

        const now = new Date();
        let expiredFound = false;

        show.seats.forEach(seat => {
            if (seat.status === 'Locked' && seat.lockedUntil < now) {
                seat.status = 'Available';
                seat.lockedUntil = null;
                seat.userId = null;
                expiredFound = true;
            }
        });

        if (expiredFound) {
            await show.save();
        }

        res.json(show.seats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Lock Seats (Existing)
const lockSeats = async (req, res) => {
    let { showId, selectedSeats } = req.body;
    const userId = req.user._id;

    console.log("RECV LOCK REQUEST - showId:", showId);

    // Ensure selectedSeats is an array
    if (typeof selectedSeats === 'string') {
        try {
            selectedSeats = JSON.parse(selectedSeats);
        } catch (e) {
            console.error("Failed to parse selectedSeats string:", e);
        }
    }

    if (!Array.isArray(selectedSeats)) {
        return res.status(400).json({ message: 'selectedSeats must be an array' });
    }

    try {
        const show = await Show.findById(showId);

        if (!show) {
            return res.status(404).json({ message: 'Show not found' });
        }

        const now = new Date();
        const lockExpiry = new Date(now.getTime() + 10 * 60000); // 10 Minutes

        for (const reqSeat of selectedSeats) {
            const seatIndex = show.seats.findIndex(
                s => s.row === reqSeat.row && s.number === reqSeat.number
            );

            if (seatIndex === -1) {
                return res.status(400).json({ message: `Seat ${reqSeat.row}${reqSeat.number} not found` });
            }

            const seat = show.seats[seatIndex];

            if (seat.status === 'Booked') {
                return res.status(400).json({ message: `Seat ${reqSeat.row}${reqSeat.number} is already booked` });
            }

            if (seat.status === 'Locked' && seat.lockedUntil > now) {
                if (seat.userId && seat.userId.toString() !== userId.toString()) {
                    return res.status(400).json({ message: `Seat ${reqSeat.row}${reqSeat.number} is temporarily locked by another user` });
                }
            }

            // Update show seat status
            show.seats[seatIndex].status = 'Locked';
            show.seats[seatIndex].lockedUntil = lockExpiry;
            show.seats[seatIndex].userId = userId;
        }

        await show.save();

        const totalAmount = selectedSeats.reduce((acc, seat) => acc + (seat.price || 0), 0);

        const booking = await Booking.create({
            userId,
            showId,
            selectedSeats: selectedSeats.map(s => ({
                row: s.row,
                number: s.number,
                seatType: s.type || s.seatType || 'Standard',
                price: s.price
            })),
            totalAmount,
            expiresAt: lockExpiry,
            status: 'Pending'
        });

        res.status(201).json(booking);

    } catch (error) {
        console.error("BLOCKING ERROR:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Booking Details (Summary)
// @route   GET /api/bookings/:id
// @access  Protected
const getBookingDetails = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate('showId')
            .populate({
                path: 'showId',
                populate: { path: 'movieId screenId' }
            });

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Populate nested paths manually if needed or chained properly above.
        // showId.movieId -> needed for title
        // showId.screenId -> needed for hall name

        // Check if user is owner
        if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to view this booking' });
        }

        res.json(booking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create Razorpay Order
// @route   POST /api/bookings/create-order
// @access  Protected
const createRazorpayOrder = async (req, res) => {
    try {
        const { bookingId } = req.body;
        const booking = await Booking.findById(bookingId);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        const options = {
            amount: booking.totalAmount * 100, // amount in the smallest currency unit (paise)
            currency: "INR",
            receipt: `rcpt_${bookingId.slice(-6)}`,
        };

        const order = await razorpay.orders.create(options);
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Confirm Booking (Payment Success)
// @route   POST /api/bookings/confirm
// @access  Protected
const confirmBooking = async (req, res) => {
    const { bookingId, razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

    // Verify Payment Signature if Razorpay details provided
    if (razorpay_payment_id && razorpay_signature) {
        // Skip verification for simulated signatures in demo mode
        if (razorpay_signature.startsWith('SIM_SIG_')) {
            console.log("Demo signature detected, bypassing verification");
        } else {
            const body = razorpay_order_id + "|" + razorpay_payment_id;
            const expectedSignature = crypto
                .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "default_secret")
                .update(body.toString())
                .digest("hex");

            if (expectedSignature !== razorpay_signature) {
                return res.status(400).json({ message: 'Invalid payment signature' });
            }
        }
    }

    try {
        const booking = await Booking.findById(bookingId);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (booking.status === 'Confirmed') {
            return res.status(400).json({ message: 'Booking already confirmed' });
        }

        if (booking.status === 'Cancelled') {
            return res.status(400).json({ message: 'Booking is cancelled' });
        }

        // Check expiry (Allow some grace or check against DB status)
        if (new Date() > new Date(booking.expiresAt) && booking.status !== 'Pending') {
            return res.status(400).json({ message: 'Booking expired. Please try again.' });
        }

        // Update Show Seats to 'Booked'
        const show = await Show.findById(booking.showId);

        for (const bookedSeat of booking.selectedSeats) {
            const seatIndex = show.seats.findIndex(
                s => s.row === bookedSeat.row && s.number === bookedSeat.number
            );

            if (seatIndex !== -1) {
                show.seats[seatIndex].status = 'Booked';
                show.seats[seatIndex].userId = booking.userId;
                show.seats[seatIndex].lockedUntil = null;
            }
        }

        await show.save();

        // Generate QR Code
        const qrData = JSON.stringify({
            id: booking._id,
            user: booking.userId,
            seats: booking.selectedSeats.map(s => `${s.row}${s.number}`)
        });

        const qrCodeUrl = await QRCode.toDataURL(qrData);

        // Update Booking
        booking.status = 'Confirmed';
        booking.paymentId = razorpay_payment_id || `PAY-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        booking.qrCode = qrCodeUrl;

        await booking.save();

        res.json(booking);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Booking Details (Public/Verify)
// @route   GET /api/bookings/ticket/:id
// @access  Protected
const getTicket = async (req, res) => {
    // Same as getBookingDetails but maybe less strict on populate if needed for scanner?
    // For now reuse getBookingDetails logic or similar
    return getBookingDetails(req, res);
};

// @desc    Get User Bookings
// @route   GET /api/bookings/my
// @access  Protected
const getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .populate({
                path: 'showId',
                populate: { path: 'movieId' } // Just movie title for list
            });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Cancel Booking
// @route   DELETE /api/bookings/:id
// @access  Protected
const cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Check if user is owner
        if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Release seats if show exists
        const show = await Show.findById(booking.showId);
        if (show) {
            for (const bookedSeat of booking.selectedSeats) {
                const seatIndex = show.seats.findIndex(
                    s => s.row === bookedSeat.row && s.number === bookedSeat.number
                );

                if (seatIndex !== -1) {
                    const seat = show.seats[seatIndex];
                    // Only release if it's currently booked/locked by this specific user
                    if (seat.userId && seat.userId.toString() === booking.userId.toString()) {
                        seat.status = 'Available';
                        seat.userId = null;
                        seat.lockedUntil = null;
                    }
                }
            }
            await show.save();
        }

        if (booking.status === 'Confirmed') {
            const refund = booking.totalAmount * 0.8;
            booking.refundAmount = refund;

            // Add back to user wallet
            const user = await User.findById(booking.userId);
            if (user) {
                user.walletBalance = (user.walletBalance || 0) + refund;
                await user.save();
            }
        }

        booking.status = 'Cancelled';
        await booking.save();

        res.json({
            message: 'Booking cancelled successfully',
            refundAmount: booking.refundAmount
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getShowSeats,
    lockSeats,
    getBookingDetails,
    confirmBooking,
    getUserBookings,
    getTicket,
    createRazorpayOrder,
    cancelBooking
};
