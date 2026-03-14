import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const { user, refreshUser } = useContext(AuthContext);
    const [stats, setStats] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        fetchData();
    }, [user]);

    const fetchData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            if (user.role === 'admin') {
                const res = await axios.get('http://localhost:5001/api/analytics/admin', config);
                setStats(res.data);
            } else if (user.role === 'organizer') {
                const res = await axios.get('http://localhost:5001/api/analytics/organizer', config);
                setStats(res.data);
            } else {
                // Customer - Get My Bookings
                const res = await axios.get('http://localhost:5001/api/bookings/my', config);
                setBookings(res.data);
            }
        } catch (error) {
            console.error(error);
        }
        setLoading(false);
    };

    const handleCancel = async (bookingId) => {
        if (!window.confirm("Are you sure you want to cancel this booking?")) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`http://localhost:5001/api/bookings/${bookingId}`, config);
            fetchData(); // Refresh list
            refreshUser(); // Sync wallet balance
        } catch (error) {
            alert(error.response?.data?.message || "Could not cancel booking");
        }
    };

    if (!user) return <div className="flex justify-center items-center h-screen">Loading...</div>;

    const StatCard = ({ title, value, color, icon, delay = 0 }) => {
        const colors = {
            blue: 'from-blue-500 to-indigo-600 shadow-blue-500/20',
            green: 'from-emerald-500 to-teal-600 shadow-emerald-500/20',
            purple: 'from-purple-500 to-indigo-600 shadow-purple-500/20',
            orange: 'from-orange-500 to-red-600 shadow-orange-500/20',
            teal: 'from-teal-400 to-emerald-500 shadow-teal-500/20',
            indigo: 'from-indigo-500 to-blue-600 shadow-indigo-500/20'
        };

        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay, duration: 0.5 }}
                className="glass-card p-6 rounded-[2rem] relative overflow-hidden group hover:scale-[1.02] transition-all duration-300"
            >
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${colors[color] || colors.blue} opacity-10 blur-3xl -mr-10 -mt-10 group-hover:opacity-20 transition-opacity`}></div>
                <div className="relative z-10">
                    <p className="text-[10px] font-black hover:text-white text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${colors[color] || colors.blue}`}></span>
                        {title}
                    </p>
                    <h4 className="text-3xl font-black text-white tracking-tighter italic uppercase">{value}</h4>
                </div>
            </motion.div>
        );
    };

    return (
        <div className="min-h-screen bg-[#0D1117] text-slate-200">
            {/* Background Glows */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
                <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-indigo-600/5 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-purple-600/5 rounded-full blur-[120px]"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
                {/* Header Section */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6"
                >
                    <div>
                        <span className="text-indigo-400 font-black text-[10px] uppercase tracking-[0.4em] mb-3 block">Command Center</span>
                        <h1 className="text-5xl font-black text-white tracking-tighter uppercase italic leading-none">
                            {user.role} <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Dashboard</span>
                        </h1>
                        <div className="flex items-center gap-4 mt-4">
                            <p className="text-slate-500 font-medium tracking-tight">Active session for <span className="text-slate-300">{user.name}</span></p>
                            {user.role === 'customer' && (
                                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Wallet: ₹{user.walletBalance || 0}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <div className="space-y-12">
                        {/* --- ADMIN DASHBOARD --- */}
                        {user.role === 'admin' && stats && (
                            <div className="space-y-12">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                    <StatCard title="Global Revenue" value={`₹${stats.totalRevenue.toLocaleString()}`} color="blue" delay={0.1} />
                                    <StatCard title="Total Transactions" value={stats.totalBookings} color="green" delay={0.2} />
                                    <StatCard title="Active Organizers" value={stats.activeOrganizers} color="purple" delay={0.3} />
                                    <StatCard title="Library Size" value={stats.totalMovies} color="orange" delay={0.4} />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Link to="/venue" className="glass-card p-10 rounded-[2.5rem] flex items-center justify-between group hover:bg-white/[0.03] transition-all">
                                        <div>
                                            <h4 className="text-xl font-black text-white uppercase italic tracking-tight mb-2">Venue Infrastructure</h4>
                                            <p className="text-slate-500 text-sm font-medium">Manage cinematic properties globally</p>
                                        </div>
                                        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-7h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                        </div>
                                    </Link>
                                    <Link to="/shows" className="glass-card p-10 rounded-[2.5rem] flex items-center justify-between group hover:bg-white/[0.03] transition-all">
                                        <div>
                                            <h4 className="text-xl font-black text-white uppercase italic tracking-tight mb-2">Show Scheduling</h4>
                                            <p className="text-slate-500 text-sm font-medium">Coordinate system-wide screening times</p>
                                        </div>
                                        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-purple-600 transition-colors">
                                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        </div>
                                    </Link>
                                </div>
                            </div>
                        )}

                        {/* --- ORGANIZER DASHBOARD --- */}
                        {user.role === 'organizer' && stats && (
                            <div className="space-y-12">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <StatCard title="Accumulated Revenue" value={`₹${stats.totalRevenue.toLocaleString()}`} color="teal" delay={0.1} />
                                    <StatCard title="Managed Productions" value={stats.totalShows} color="indigo" delay={0.2} />
                                </div>

                                <div className="glass-card rounded-[2.5rem] overflow-hidden">
                                    <div className="p-8 border-b border-white/5">
                                        <h4 className="text-lg font-black text-white uppercase italic tracking-widest">Performance Analytics</h4>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full">
                                            <thead className="bg-white/5">
                                                <tr>
                                                    <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Production / Timeline</th>
                                                    <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Tickets</th>
                                                    <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Yield</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {stats.showStats.length > 0 ? (
                                                    stats.showStats.map((show) => (
                                                        <tr key={show.showId} className="hover:bg-white/[0.02] transition-colors">
                                                            <td className="px-8 py-6">
                                                                <div className="font-black text-white uppercase text-sm mb-1">{show.movieTitle}</div>
                                                                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                                                    {new Date(show.showTime).toLocaleDateString()} • {new Date(show.showTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                </div>
                                                            </td>
                                                            <td className="px-8 py-6 text-slate-300 font-black text-sm">{show.ticketsSold}</td>
                                                            <td className="px-8 py-6 text-emerald-400 font-black text-sm italic uppercase tracking-widest">₹{show.revenue}</td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="3" className="px-8 py-10 text-center text-slate-500 font-bold uppercase tracking-widest text-xs">No active bookings detected</td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* --- CUSTOMER DASHBOARD --- */}
                        {user.role === 'customer' && (
                            <div className="space-y-12">
                                <div className="flex justify-between items-center">
                                    <h4 className="text-2xl font-black text-white uppercase italic tracking-tight">Active Bookings</h4>
                                    <span className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        Total: {bookings.length}
                                    </span>
                                </div>

                                {bookings.length === 0 ? (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="glass-card p-24 rounded-[3rem] text-center"
                                    >
                                        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8">
                                            <svg className="w-12 h-12 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" /></svg>
                                        </div>
                                        <p className="text-slate-500 text-lg font-medium mb-10 tracking-tight">Your cinematic journey hasn't started yet.</p>
                                        <Link to="/" className="inline-flex items-center gap-3 bg-white text-black px-10 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-white/5">
                                            Browse Premiere Library
                                        </Link>
                                    </motion.div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                        {bookings.map((booking, idx) => (
                                            <motion.div
                                                key={booking._id}
                                                initial={{ opacity: 0, y: 30 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: idx * 0.1 }}
                                                className="glass-card rounded-[2.5rem] overflow-hidden group"
                                            >
                                                <div className="p-8">
                                                    <div className="flex justify-between items-start mb-6">
                                                        <div className={`p-1.5 rounded-lg border flex items-center justify-center ${booking.status === 'Confirmed' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' :
                                                            booking.status === 'Pending' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' : 'bg-red-500/10 border-red-500/20 text-red-500'
                                                            }`}>
                                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                                                        </div>
                                                        <span className={`text-[10px] font-black uppercase tracking-widest ${booking.status === 'Confirmed' ? 'text-emerald-500' :
                                                            booking.status === 'Pending' ? 'text-amber-500' : 'text-red-500'
                                                            }`}>
                                                            {booking.status}
                                                        </span>
                                                    </div>

                                                    <h5 className="text-xl font-black text-white italic uppercase tracking-tighter mb-2 line-clamp-1">{booking.showId?.movieId?.title}</h5>
                                                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-8">
                                                        {new Date(booking.showId?.showTime).toLocaleDateString()} • {new Date(booking.showId?.showTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>

                                                    <div className="flex justify-between items-center bg-white/[0.03] rounded-2xl p-4 border border-white/5">
                                                        <div>
                                                            <div className="text-slate-500 text-[8px] font-black uppercase tracking-widest mb-1">Seats</div>
                                                            <div className="text-white font-black text-sm">{booking.selectedSeats.length}X SEC</div>
                                                        </div>
                                                        <div className="text-right">
                                                            <div className="text-slate-500 text-[8px] font-black uppercase tracking-widest mb-1">Total</div>
                                                            <div className="text-white font-black text-sm italic transition-all group-hover:text-indigo-400">₹{booking.totalAmount}</div>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col gap-2 mt-6">
                                                        {booking.status === 'Confirmed' && (
                                                            <Link to={`/ticket/${booking._id}`} className="block text-center w-full py-4 bg-white text-black rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors shadow-lg shadow-white/5">
                                                                Retrieve Access Code
                                                            </Link>
                                                        )}

                                                        {booking.status === 'Pending' && (
                                                            <Link to={`/payment/${booking._id}`} className="block text-center w-full py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20">
                                                                Authorize Payment
                                                            </Link>
                                                        )}

                                                        {booking.status !== 'Cancelled' && (
                                                            <button
                                                                onClick={() => handleCancel(booking._id)}
                                                                className="text-center w-full py-3 bg-red-500/10 text-red-500/50 hover:text-red-500 hover:bg-red-500/20 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] transition-all border border-red-500/0 hover:border-red-500/20"
                                                            >
                                                                Relinquish Reservation
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
