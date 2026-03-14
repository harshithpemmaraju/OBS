const mongoose = require('mongoose');

const screenSchema = new mongoose.Schema({
    hallId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hall',
        required: true
    },
    name: {
        type: String,
        required: true // e.g., "Screen 1", "IMAX"
    },
    totalSeats: {
        type: Number,
        required: true
    },
    seatLayout: [
        {
            row: { type: String, required: true }, // Row Label: A, B, C...
            seats: [
                {
                    number: { type: Number, required: true }, // Seat Number: 1, 2, 3...
                    type: {
                        type: String,
                        enum: ['Standard', 'Premium', 'Balcony'],
                        default: 'Standard'
                    },
                    status: {
                        type: String,
                        enum: ['Available', 'Maintenance'],
                        default: 'Available'
                    }
                }
            ]
        }
    ]
}, { timestamps: true });

module.exports = mongoose.model('Screen', screenSchema);
