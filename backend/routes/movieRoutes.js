const express = require('express');
const {
    addMovie,
    getMovies,
    createShow,
    getShowsByMovie,
    getShowDetails,
    deleteMovie,
    updateMovie,
    updateShow,
    deleteShow
} = require('../controllers/movieController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.route('/')
    .post(protect, authorize('organizer', 'admin'), upload.single('poster'), addMovie)
    .get(getMovies);

router.route('/shows')
    .post(protect, authorize('organizer', 'admin'), createShow);

router.route('/shows/:id')
    .put(protect, authorize('organizer', 'admin'), updateShow)
    .delete(protect, authorize('organizer', 'admin'), deleteShow);

router.route('/:movieId/shows')
    .get(getShowsByMovie);

router.route('/:id')
    .put(protect, authorize('organizer', 'admin'), upload.single('poster'), updateMovie)
    .delete(protect, authorize('organizer', 'admin'), deleteMovie);

router.route('/show/:id')
    .get(getShowDetails);

module.exports = router;
