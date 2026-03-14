const Hall = require('../models/Hall');
const Screen = require('../models/Screen');

// @desc    Create a new hall
// @route   POST /api/venue/halls
// @access  Organizer/Admin
const createHall = async (req, res) => {
    const { name, address, location } = req.body;

    try {
        const hall = await Hall.create({
            organizerId: req.user._id,
            name,
            address,
            location
        });
        res.status(201).json(hall);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all halls for the logged-in organizer
// @route   GET /api/venue/halls
// @access  Organizer/Admin
const getHalls = async (req, res) => {
    try {
        // If admin, maybe return all? For now let's stick to "my halls" or all if param provided
        // Prompt says "Organizer 1 cannot edit Hall created by Organizer 2"
        const query = req.user.role === 'admin' ? {} : { organizerId: req.user._id };
        const halls = await Hall.find(query);
        res.json(halls);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a screen for a hall
// @route   POST /api/venue/screens
// @access  Organizer/Admin
const createScreen = async (req, res) => {
    const { hallId, name, rows, cols, premiumRows = [] } = req.body;
    // Simplified input: rows (number), cols (number), premiumRows (array of row numbers)
    // We will generate the seatLayout on the server for consistency, or client can send full layout.
    // Let's assume the client sends a simplified structural config for auto-generation to start.

    try {
        const hall = await Hall.findById(hallId);

        if (!hall) {
            return res.status(404).json({ message: 'Hall not found' });
        }

        // Check ownership
        if (req.user.role !== 'admin' && hall.organizerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to add screen to this hall' });
        }

        // Generate Seat Layout
        const seatLayout = [];
        let totalSeats = 0;
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

        for (let r = 0; r < rows; r++) {
            const rowLabel = alphabet[r] || `R${r + 1}`;
            const rowSeats = [];
            for (let c = 1; c <= cols; c++) {
                rowSeats.push({
                    number: c,
                    type: premiumRows.includes(r + 1) ? 'Premium' : 'Standard',
                    status: 'Available'
                });
                totalSeats++;
            }
            seatLayout.push({ row: rowLabel, seats: rowSeats });
        }

        const screen = await Screen.create({
            hallId,
            name,
            totalSeats,
            seatLayout
        });

        res.status(201).json(screen);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get screens for a hall
// @route   GET /api/venue/screens/:hallId
// @access  Public (or Protected?) - Let's keep protected for management, public for booking
const getScreens = async (req, res) => {
    try {
        const mongoose = require('mongoose');
        const hallId = mongoose.Types.ObjectId.isValid(req.params.hallId)
            ? new mongoose.Types.ObjectId(req.params.hallId)
            : req.params.hallId;

        console.log('Fetching screens for hallId:', hallId);
        const screens = await Screen.find({ hallId: hallId });
        console.log('Found screens:', screens.length);
        res.json(screens);
    } catch (error) {
        console.error('getScreens Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a hall
// @route   PUT /api/venue/halls/:id
const updateHall = async (req, res) => {
    try {
        let hall = await Hall.findById(req.params.id);
        if (!hall) return res.status(404).json({ message: 'Hall not found' });
        if (req.user.role !== 'admin' && hall.organizerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        hall = await Hall.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(hall);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Delete a hall
// @route   DELETE /api/venue/halls/:id
const deleteHall = async (req, res) => {
    try {
        const hall = await Hall.findById(req.params.id);
        if (!hall) return res.status(404).json({ message: 'Hall not found' });
        if (req.user.role !== 'admin' && hall.organizerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        await Screen.deleteMany({ hallId: req.params.id });
        await Hall.findByIdAndDelete(req.params.id);
        res.json({ message: 'Hall and its screens removed' });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Update a screen
// @route   PUT /api/venue/screens/:id
const updateScreen = async (req, res) => {
    const { name, rows, cols, premiumRows = [] } = req.body;
    try {
        let screen = await Screen.findById(req.params.id).populate('hallId');
        if (!screen) return res.status(404).json({ message: 'Screen not found' });
        if (req.user.role !== 'admin' && screen.hallId.organizerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        let updateData = { name };
        if (rows && cols) {
            const seatLayout = [];
            let totalSeats = 0;
            const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            for (let r = 0; r < rows; r++) {
                const rowLabel = alphabet[r] || `R${r + 1}`;
                const rowSeats = [];
                for (let c = 1; c <= cols; c++) {
                    rowSeats.push({ number: c, type: premiumRows.includes(r + 1) ? 'Premium' : 'Standard', status: 'Available' });
                    totalSeats++;
                }
                seatLayout.push({ row: rowLabel, seats: rowSeats });
            }
            updateData.rows = rows;
            updateData.cols = cols;
            updateData.seatLayout = seatLayout;
            updateData.totalSeats = totalSeats;
        }
        screen = await Screen.findByIdAndUpdate(req.params.id, updateData, { new: true });
        res.json(screen);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Delete a screen
// @route   DELETE /api/venue/screens/:id
const deleteScreen = async (req, res) => {
    try {
        const screen = await Screen.findById(req.params.id).populate('hallId');
        if (!screen) return res.status(404).json({ message: 'Screen not found' });
        if (req.user.role !== 'admin' && screen.hallId.organizerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        await Screen.findByIdAndDelete(req.params.id);
        res.json({ message: 'Screen removed' });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { createHall, getHalls, updateHall, deleteHall, createScreen, getScreens, updateScreen, deleteScreen };
