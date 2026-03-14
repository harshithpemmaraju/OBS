const mongoose = require('mongoose');

const showSchema = new mongoose.Schema({
    movieId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Movie',
        required: true
    },
    screenId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Screen',
        required: true
    },
    showTime: {
        type: Date,
        required: true
    },
    ticketPrice: {
        Standard: { type: Number, required: true },
        Premium: { type: Number, required: true }
    },
    seats: [
        {
            row: String,
            number: Number,
            type: { type: String, enum: ['Standard', 'Premium'] },
            status: {
                type: String,
                enum: ['Available', 'Locked', 'Booked'],
                default: 'Available'
            },
            lockedUntil: { type: Date },
            userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } // Who locked/booked it
        }
    ]
}, { timestamps: true });

// Index for expiring locked seats (TTL)? 
// MongoDB TTL indexes work on documents, not array subdocuments.
// We will handle unlocking via logic/cron, or a separate Lock collection if strictly needed.
// For now, checks will be done at read time or via background job.
// But we CAN index lockedUntil for easier querying.

module.exports = mongoose.model('Show', showSchema);
