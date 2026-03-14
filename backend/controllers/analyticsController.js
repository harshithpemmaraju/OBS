const Booking = require('../models/Booking');
const User = require('../models/User');
const Movie = require('../models/Movie');
const Show = require('../models/Show');
const Hall = require('../models/Hall');

// @desc    Get Admin Analytics (Platform Wide)
// @route   GET /api/analytics/admin
// @access  Admin
const getAdminStats = async (req, res) => {
    try {
        // 1. Total Revenue (Sum of totalAmount in Confirmed Bookings)
        const revenue = await Booking.aggregate([
            { $match: { status: 'Confirmed' } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);

        // 2. Total Bookings count
        const totalBookings = await Booking.countDocuments({ status: 'Confirmed' });

        // 3. Active Organizers
        const activeOrganizers = await User.countDocuments({ role: 'organizer' });

        // 4. Top Movies (by booking count)
        // We need to join with Shows then Movies.
        // Simplified: Group by showId, then we'd need to populate.
        // Let's just count total movies for now or do a simple aggregation.
        const totalMovies = await Movie.countDocuments();

        res.json({
            totalRevenue: revenue[0]?.total || 0,
            totalBookings,
            activeOrganizers,
            totalMovies
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Organizer Analytics (My Shows)
// @route   GET /api/analytics/organizer
// @access  Organizer
const getOrganizerStats = async (req, res) => {
    try {
        // 1. Find all movies/shows by this organizer
        // First find movies by organizer
        const validMovies = await Movie.find({ organizerId: req.user._id }).select('_id');
        const validMovieIds = validMovies.map(m => m._id);

        // Find shows for these movies (Or we can find Halls by Organizer -> Screens -> Shows)
        // Actually Movie has organizerId. Show has movieId.
        // Let's rely on Movies for ownership of the "Content", or Halls for ownership of "Venue".
        // Usually revenue belongs to Venue owner.
        // Let's find Halls owned by Organizer.
        const halls = await Hall.find({ organizerId: req.user._id }).select('_id');
        // Find Screens in these halls
        // (We need to import Screen model but we can do a deep lookup or just use Movie ownership for simplicity in this prompt)
        // The prompt says "Organizer creates Movie details... Organizer dashboard: Show-wise bookings".
        // Let's assume Organizer owns the Movies/Shows they created.

        // Find Shows for movies owned by Organizer
        const shows = await Show.find({ movieId: { $in: validMovieIds } });
        const showIds = shows.map(s => s._id);

        // 2. Calculate Revenue
        const revenue = await Booking.aggregate([
            { $match: { status: 'Confirmed', showId: { $in: showIds } } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);

        // 3. Show-wise stats
        // We want: Show Title (Movie), Date, Tickets Sold, Revenue
        // Group bookings by showId
        const showStats = await Booking.aggregate([
            { $match: { status: 'Confirmed', showId: { $in: showIds } } },
            {
                $group: {
                    _id: '$showId',
                    revenue: { $sum: '$totalAmount' },
                    ticketsSold: { $sum: { $size: '$selectedSeats' } }
                }
            }
        ]);

        // Populate details manually or via second query
        const enrichedStats = await Promise.all(showStats.map(async (stat) => {
            const show = await Show.findById(stat._id)
                .populate('movieId', 'title')
                .select('showTime');
            return {
                showId: stat._id,
                movieTitle: show?.movieId?.title || 'Unknown',
                showTime: show?.showTime,
                revenue: stat.revenue,
                ticketsSold: stat.ticketsSold
            };
        }));

        res.json({
            totalRevenue: revenue[0]?.total || 0,
            totalShows: shows.length,
            showStats: enrichedStats
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAdminStats, getOrganizerStats };
