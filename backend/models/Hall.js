const mongoose = require('mongoose');

const hallSchema = new mongoose.Schema({
    organizerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    location: {
        type: String, // City or Area
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Hall', hallSchema);
