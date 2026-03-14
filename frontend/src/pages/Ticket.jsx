import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { motion } from 'framer-motion';

const Ticket = () => {
    const { bookingId } = useParams();
    const { user } = useContext(AuthContext);

    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTicket();
    }, [bookingId]);

    const fetchTicket = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const res = await axios.get(`http://localhost:5001/api/bookings/ticket/${bookingId}`, config);
            setBooking(res.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">Generating Ticket...</div>;
    if (!booking) return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">Ticket not found</div>;

    return (
        <div className="min-h-screen bg-[#0F172A] py-16 px-4 flex flex-col items-center justify-center font-sans">
            <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="bg-white rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] overflow-hidden max-w-sm w-full relative group"
            >
                {/* Header with Movie Art Feel */}
                <div className="bg-gradient-to-br from-indigo-600 via-blue-700 to-violet-800 p-8 text-white relative">
                    <div className="flex justify-between items-start mb-6">
                        <div className="p-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 20l4-16m2 16l4-16" />
                            </svg>
                        </div>
                        <div className="text-[10px] font-black uppercase tracking-[0.2em] bg-white/20 px-3 py-1 rounded-full backdrop-blur-md">Electronic Ticket</div>
                    </div>

                    <h2 className="text-3xl font-black uppercase leading-tight mb-2 drop-shadow-lg tracking-tight">{booking.showId?.movieId?.title}</h2>
                    <div className="flex gap-2 mb-4">
                        <span className="text-[10px] bg-white/10 px-2 py-1 rounded border border-white/20">{booking.showId?.movieId?.genre}</span>
                        <span className="text-[10px] bg-white/10 px-2 py-1 rounded border border-white/20">{booking.showId?.movieId?.language}</span>
                    </div>

                    {/* Decorative Circle Cutouts */}
                    <div className="absolute -bottom-5 -left-5 w-10 h-10 bg-[#0F172A] rounded-full z-10 shadow-inner"></div>
                    <div className="absolute -bottom-5 -right-5 w-10 h-10 bg-[#0F172A] rounded-full z-10 shadow-inner"></div>
                </div>

                {/* Dashed Separator */}
                <div className="h-px w-full border-b-2 border-dashed border-gray-200 bg-white px-8 relative">
                    <div className="absolute inset-x-8 -top-[1px] h-px bg-white"></div>
                </div>

                {/* Ticket Details */}
                <div className="px-8 py-8 bg-white space-y-6">
                    <div className="grid grid-cols-2 gap-8">
                        <div>
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Show Date</p>
                            <p className="font-extrabold text-gray-900 text-sm">
                                {new Date(booking.showId?.showTime).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Time</p>
                            <p className="font-extrabold text-gray-900 text-sm">
                                {new Date(booking.showId?.showTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                        <div>
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Cinema Hall</p>
                            <p className="font-extrabold text-gray-900 text-sm">{booking.showId?.screenId?.hallId?.name || 'Grand Hall'}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Screen</p>
                            <p className="font-extrabold text-gray-900 text-sm">{booking.showId?.screenId?.name}</p>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-gray-50 flex flex-col items-center">
                        <p className="text-[9px] text-indigo-600 font-black uppercase tracking-[0.3em] mb-3">Your Selected Seats</p>
                        <div className="flex flex-wrap justify-center gap-2">
                            {booking.selectedSeats.map(s => (
                                <span key={`${s.row}${s.number}`} className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl text-lg font-black shadow-sm border border-indigo-100">
                                    {s.row}{s.number}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Validation Section */}
                <div className="bg-gray-50 p-8 flex flex-col items-center space-y-6">
                    <div className="p-4 bg-white rounded-3xl shadow-sm border border-gray-100 relative group-hover:scale-105 transition-transform duration-500">
                        {booking.qrCode ? (
                            <img src={booking.qrCode} alt="Ticket QR" className="w-36 h-36" />
                        ) : (
                            <div className="w-36 h-36 flex items-center justify-center text-[10px] text-gray-400 font-bold uppercase animate-pulse">Scanning...</div>
                        )}
                        <div className="absolute -inset-1 border-2 border-indigo-500/20 rounded-[2rem] pointer-events-none"></div>
                    </div>

                    <div className="text-center">
                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-1">Transaction Success</p>
                        <p className="text-[10px] font-mono text-gray-500 bg-gray-200/50 px-3 py-1 rounded-full">{booking.paymentId}</p>
                    </div>

                    <Link
                        to="/dashboard"
                        className="w-full py-4 bg-gray-900 text-white text-center rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-black hover:-translate-y-1 transition-all"
                    >
                        Go to My Bookings
                    </Link>

                    <button
                        onClick={() => window.print()}
                        className="text-[9px] font-black uppercase text-indigo-600 tracking-widest hover:text-indigo-800 transition-colors"
                    >
                        Save as PDF
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default Ticket;
