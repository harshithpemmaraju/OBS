import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const BookTicket = () => {
    const { movieId } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    // States
    const [movie, setMovie] = useState(null);
    const [shows, setShows] = useState([]);
    const [selectedShow, setSelectedShow] = useState(null);
    const [seats, setSeats] = useState([]); // Seat layout for selected show
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [loadingShows, setLoadingShows] = useState(false);
    const [loadingSeats, setLoadingSeats] = useState(false);
    const [bookingProcessing, setBookingProcessing] = useState(false);
    const [error, setError] = useState('');
    const [razorpayLoaded, setRazorpayLoaded] = useState(false);

    useEffect(() => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        script.onload = () => setRazorpayLoaded(true);
        document.body.appendChild(script);
    }, []);

    useEffect(() => {
        fetchMovieAndShows();
    }, [movieId]);

    const fetchMovieAndShows = async () => {
        setLoadingShows(true);
        try {
            // Fetch Movie Info (Ideally separate endpoint or generic movies one)
            // But we can get it from the shows endpoint if populated, or simpler:
            // Let's just assume we get movie list and find one, or ideally fetch by ID.
            // Since we don't have getMovieById, let's use the Shows endpoint which populates movie
            // OR add getMovieById. Let's add getMovieById quickly or filter from list? 
            // Better: Get shows, and pick movie details from the first one.

            const showsRes = await axios.get(`http://localhost:5001/api/movies/${movieId}/shows`);
            setShows(showsRes.data);

            if (showsRes.data.length > 0) {
                // If populated correctly in backend
                // The backend controller for getShowsByMovie does NOT populate Movie details fully in the root array
                // It finds shows where movieId matches. 
                // Let's fetch movie list to get details or rely on user knowing what they clicked.
                // For now, let's just show the title from the first show or fetch movies.
                // Actually, let's fetch ALL movies and find the one.
                const moviesRes = await axios.get('http://localhost:5001/api/movies');
                const foundMovie = moviesRes.data.find(m => m._id === movieId);
                setMovie(foundMovie);
            }
        } catch (error) {
            console.error(error);
        }
        setLoadingShows(false);
    };

    const fetchSeats = async (showId) => {
        setLoadingSeats(true);
        try {
            // We use the booking endpoint to get UP-TO-DATE seat status
            // But we also need layout structure (rows/cols).
            // The Show object in DB has `seats` array which is flat.
            // Screen has `seatLayout` which is nested rows.
            // We need to map the flat status to the nested layout.

            // 1. Get Show Details (which includes current flat seat status)
            const showRes = await axios.get(`http://localhost:5001/api/movies/show/${showId}`);
            const showData = showRes.data;

            // 2. To render grid easily, we need the Row/Col structure.
            // We can reconstruct it from the flat list if it has row/number info.
            // showData.seats is [{row: 'A', number: 1, status: 'Available', ...}, ...]

            // Group by Row
            const seatsByRow = {};
            showData.seats.forEach(seat => {
                if (!seatsByRow[seat.row]) seatsByRow[seat.row] = [];
                seatsByRow[seat.row].push(seat);
            });

            // Convert to array and sort
            const layout = Object.keys(seatsByRow).sort().map(rowLabel => {
                return {
                    row: rowLabel,
                    seats: seatsByRow[rowLabel].sort((a, b) => a.number - b.number)
                };
            });

            setSeats(layout);
            setSelectedShow(showData);
            setSelectedSeats([]); // Reset selection
        } catch (error) {
            console.error(error);
        }
        setLoadingSeats(false);
    };

    const handleSeatClick = (seat) => {
        if (seat.status !== 'Available') return;

        const isSelected = selectedSeats.some(s => s.row === seat.row && s.number === seat.number);

        if (isSelected) {
            setSelectedSeats(selectedSeats.filter(s => !(s.row === seat.row && s.number === seat.number)));
        } else {
            // Max 10 seats
            if (selectedSeats.length >= 10) {
                alert("You can only select up to 10 seats.");
                return;
            }
            // Add price info
            const price = seat.type === 'Premium'
                ? selectedShow.ticketPrice.Premium
                : selectedShow.ticketPrice.Standard;

            setSelectedSeats([...selectedSeats, { ...seat, price }]);
        }
    };

    const handleProceed = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        if (!razorpayLoaded) {
            alert("Payment gateway is still loading. Please wait a moment.");
            return;
        }

        setBookingProcessing(true);
        setError('');

        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            // 1. Lock seats and create pending booking
            const lockPayload = {
                showId: selectedShow._id,
                selectedSeats: selectedSeats.map(s => ({
                    row: String(s.row),
                    number: Number(s.number),
                    seatType: String(s.type || s.seatType || 'Standard'),
                    price: Number(s.price || 0)
                }))
            };

            const lockRes = await axios.post('http://localhost:5001/api/bookings/lock', lockPayload, config);
            const booking = lockRes.data;

            // 2. Redirect to the Simulated Razorpay App
            navigate(`/razorpay-app/${booking._id}`);

        } catch (error) {
            setError(error.response?.data?.message || 'Booking failed. Seats might be unavailable.');
            fetchSeats(selectedShow._id);
            setBookingProcessing(false);
        }
    };

    if (!movie && !loadingShows) return <div className="text-center py-10">Movie not found</div>;

    return (
        <div className="min-h-screen bg-gray-900 text-white pb-20">
            {/* Header / Movie Info */}
            <div className="bg-gray-800 p-6 shadow-lg">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-6 items-center">
                    {movie && <img src={movie.poster.startsWith('http') ? movie.poster : `http://localhost:5001/${movie.poster.replace(/\\/g, '/')}`} alt={movie.title} className="w-24 h-36 object-cover rounded shadow-md" />}
                    <div className="flex-1 text-center md:text-left">
                        <h1 className="text-3xl font-bold">{movie?.title}</h1>
                        <p className="text-gray-400 mt-1">{movie?.genre} | {movie?.duration} min</p>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* 1. Show Selection */}
                <div className="mb-10">
                    <h2 className="text-xl font-semibold mb-4 text-gray-300">Select Show Time</h2>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                        {shows.length === 0 ? (
                            <p className="text-gray-500">No shows available.</p>
                        ) : (
                            shows.map(show => {
                                const date = new Date(show.showTime);
                                const isSelected = selectedShow?._id === show._id;
                                return (
                                    <button
                                        key={show._id}
                                        onClick={() => fetchSeats(show._id)}
                                        className={`flex flex-col items-center px-4 py-2 rounded border transition min-w-[100px] ${isSelected ? 'bg-green-600 border-green-600 text-white' : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-500'}`}
                                    >
                                        <span className="text-xs font-bold uppercase">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                                        <span className="text-lg font-bold">{date.getDate()}</span>
                                        <span className="text-xs">{date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                                        <span className="text-[10px] mt-1 text-gray-400">{show.screenId?.name || 'Screen'}</span>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* 2. Seat Layout */}
                {selectedShow && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-semibold text-gray-300">Select Seats</h2>
                            <div className="flex gap-4 text-sm">
                                <div className="flex gap-4 text-sm">
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-gray-700 rounded"></div> Available</div>
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-green-500 rounded"></div> Selected</div>
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-yellow-600/50 rounded"></div> Processing</div>
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-red-600 rounded"></div> Blocked</div>
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-yellow-500 rounded"></div> Premium</div>
                                </div>
                            </div>
                        </div>

                        {/* Screen Visual */}
                        <div className="w-full flex justify-center mb-10 overflow-x-auto">
                            <div className="min-w-max bg-gray-800 p-8 rounded-xl shadow-2xl relative">
                                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-700 px-4 py-1 rounded text-xs tracking-widest text-gray-400 uppercase">Screen This Way</div>
                                <div className="h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent w-full mb-12 opacity-50"></div>

                                {loadingSeats ? (
                                    <div className="text-center py-10">Loading seats...</div>
                                ) : (
                                    <div className="flex flex-col gap-2">
                                        {seats.map(row => (
                                            <div key={row.row} className="flex items-center gap-4">
                                                <span className="w-6 text-center font-bold text-gray-500">{row.row}</span>
                                                <div className="flex gap-2">
                                                    {row.seats.map(seat => {
                                                        const isSelected = selectedSeats.some(s => s.row === seat.row && s.number === seat.number);
                                                        const isBooked = seat.status === 'Booked';
                                                        const isLocked = seat.status === 'Locked';

                                                        let seatClass = "w-8 h-8 rounded-t-lg transition-transform transform active:scale-95 flex items-center justify-center text-[10px]";

                                                        if (isBooked) {
                                                            seatClass += " bg-red-600 text-white cursor-not-allowed shadow-[0_0_10px_rgba(220,38,38,0.5)]";
                                                        } else if (isLocked) {
                                                            seatClass += " bg-yellow-600/30 text-yellow-600 cursor-not-allowed border border-yellow-600/50";
                                                        } else if (isSelected) {
                                                            seatClass += " bg-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.6)] cursor-pointer";
                                                        } else if (seat.type === 'Premium') {
                                                            seatClass += " bg-gray-700 border-b-2 border-yellow-500 hover:bg-gray-600 cursor-pointer text-gray-300";
                                                        } else {
                                                            seatClass += " bg-gray-700 hover:bg-gray-600 cursor-pointer text-gray-300";
                                                        }

                                                        return (
                                                            <button
                                                                key={seat.number}
                                                                className={seatClass}
                                                                disabled={isBooked || isLocked}
                                                                onClick={() => handleSeatClick(seat)}
                                                                title={`${row.row}${seat.number} - ₹${seat.type === 'Premium' ? selectedShow.ticketPrice.Premium : selectedShow.ticketPrice.Standard}`}
                                                            >
                                                                {seat.number}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* 3. Bottom Bar */}
                {selectedSeats.length > 0 && (
                    <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-4 shadow-2xl z-50">
                        <div className="max-w-7xl mx-auto flex justify-between items-center">
                            <div>
                                <p className="text-gray-400 text-sm">Selected Seats: <span className="text-white font-bold">{selectedSeats.map(s => `${s.row}${s.number}`).join(', ')}</span></p>
                                <p className="text-xl font-bold text-white mt-1">Total: ₹ {selectedSeats.reduce((acc, s) => acc + s.price, 0)}</p>
                            </div>

                            {error && <div className="text-red-500 text-sm mr-4">{error}</div>}

                            <button
                                onClick={handleProceed}
                                disabled={bookingProcessing}
                                className={`px-8 py-3 rounded-lg font-bold text-lg shadow-lg flex items-center gap-2 ${bookingProcessing ? 'bg-gray-600 cursor-wait' : 'bg-green-600 hover:bg-green-700 text-white'}`}
                            >
                                {bookingProcessing ? 'Processing...' : 'Proceed to Pay'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BookTicket;
