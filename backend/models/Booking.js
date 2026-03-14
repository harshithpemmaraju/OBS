const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
    row: String,
    number: Number,
    seatType: String, // Standard/Premium
    price: Number
}, { _id: false });

const bookingSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    showId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Show',
        required: true
    },
    selectedSeats: [seatSchema],
    totalAmount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Cancelled', 'Failed'],
        default: 'Pending' // Pending payment
    },
    paymentId: {
        type: String
    },
    qrCode: {
        type: String // URL or Data URI
    },
    refundAmount: {
        type: Number,
        default: 0
    },
    expiresAt: {
        type: Date,
        // Calculate at creation: Date.now() + 10 mins
        // We can use a TTL index here if we want the Booking doc to auto-delete, 
        // but usually we want to keep the record as "Cancelled" or "Expired" for analytics.
        // So we won't use Mongo TTL for the document itself, but logical expiration.
    }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
