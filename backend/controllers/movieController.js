const Movie = require('../models/Movie');
const Show = require('../models/Show');
const Screen = require('../models/Screen');

// @desc    Add a movie
// @route   POST /api/movies
// @access  Organizer/Admin
const addMovie = async (req, res) => {
    try {
        const { title, description, duration, genre, language, releaseDate } = req.body;
        // If file is uploaded, use its path, else use the poster URL from body (if provided)
        const poster = req.file ? req.file.path : req.body.poster;

        if (!poster) {
            return res.status(400).json({ message: 'Poster is required' });
        }

        const movie = await Movie.create({
            title, description, duration, genre, language, releaseDate, poster,
            organizerId: req.user._id
        });

        res.status(201).json(movie);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all movies (Public) or Organizer's movies (Protected)
// @route   GET /api/movies
// @access  Public
const getMovies = async (req, res) => {
    try {
        // If organizer wants ONLY their movies, we can filter.
        // For Home page, we want ALL movies.
        // Let's support query param ?organizer=true
        let query = {};
        if (req.query.organizer && req.user) {
            query = { organizerId: req.user._id };
        }

        const movies = await Movie.find(query).sort({ createdAt: -1 });
        res.json(movies);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a Show (Schedule)
// @route   POST /api/movies/shows
// @access  Organizer/Admin
const createShow = async (req, res) => {
    const { movieId, screenId, showTime, ticketPrice } = req.body;

    try {
        const screen = await Screen.findById(screenId);
        if (!screen) return res.status(404).json({ message: 'Screen not found' });

        // Initialize seats based on Screen Layout
        // Flatten the layout for the Show document
        const initialSeats = [];
        screen.seatLayout.forEach(row => {
            row.seats.forEach(seat => {
                initialSeats.push({
                    row: row.row,
                    number: seat.number,
                    type: seat.type,
                    status: 'Available'
                });
            });
        });

        const show = await Show.create({
            movieId,
            screenId,
            showTime,
            ticketPrice,
            seats: initialSeats
        });

        res.status(201).json(show);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Shows for a Movie
// @route   GET /api/movies/:movieId/shows
// @access  Public
const getShowsByMovie = async (req, res) => {
    try {
        const shows = await Show.find({ movieId: req.params.movieId })
            .populate('screenId', 'name hallId') // Get screen name
            .populate({
                path: 'screenId',
                populate: { path: 'hallId', select: 'name location' } // Get Hall name
            });

        // Filter out past shows?
        const now = new Date();
        const upcomingShows = shows.filter(show => new Date(show.showTime) > now);

        res.json(upcomingShows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Show Details (for Booking)
// @route   GET /api/movies/show/:id
// @access  Public
const getShowDetails = async (req, res) => {
    try {
        const show = await Show.findById(req.params.id)
            .populate('movieId')
            .populate({
                path: 'screenId',
                populate: { path: 'hallId', select: 'name address' }
            });

        if (!show) return res.status(404).json({ message: 'Show not found' });

        res.json(show);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete Movie
// @route   DELETE /api/movies/:id
// @access  Organizer/Admin
const deleteMovie = async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.id);

        if (!movie) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        // Check if user is the owner or an admin
        if (movie.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized to delete this movie' });
        }

        // Delete associated Shows first (optional but recommended)
        await Show.deleteMany({ movieId: req.params.id });

        // Delete Movie
        await movie.deleteOne();

        res.json({ message: 'Movie and associated shows removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update Movie
// @route   PUT /api/movies/:id
// @access  Organizer/Admin
const updateMovie = async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.id);
        if (!movie) return res.status(404).json({ message: 'Movie not found' });

        if (movie.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        let updateData = { ...req.body };
        if (req.file) {
            updateData.poster = req.file.path;
        }

        const updatedMovie = await Movie.findByIdAndUpdate(req.params.id, updateData, { new: true });
        res.json(updatedMovie);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update Show
// @route   PUT /api/movies/shows/:id
// @access  Organizer/Admin
const updateShow = async (req, res) => {
    try {
        const show = await Show.findById(req.params.id);
        if (!show) return res.status(404).json({ message: 'Show not found' });

        const movie = await Movie.findById(show.movieId);
        if (movie.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const { showTime, ticketPrice } = req.body;
        show.showTime = showTime || show.showTime;
        show.ticketPrice = ticketPrice || show.ticketPrice;

        const updatedShow = await show.save();
        res.json(updatedShow);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete Show
// @route   DELETE /api/movies/shows/:id
// @access  Organizer/Admin
const deleteShow = async (req, res) => {
    try {
        const show = await Show.findById(req.params.id);
        if (!show) return res.status(404).json({ message: 'Show not found' });

        const movie = await Movie.findById(show.movieId);
        if (movie.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await show.deleteOne();
        res.json({ message: 'Show removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    addMovie,
    getMovies,
    createShow,
    getShowsByMovie,
    getShowDetails,
    deleteMovie,
    updateMovie,
    updateShow,
    deleteShow
};
