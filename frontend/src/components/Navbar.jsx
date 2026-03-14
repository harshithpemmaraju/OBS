import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { IoMdLogOut } from "react-icons/io";

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-[#0D1117]/80 backdrop-blur-xl sticky top-0 z-50 border-b border-white/5 selection:bg-indigo-500/30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20 items-center">
                    <div className="flex-shrink-0 flex items-center">
                        <Link to="/" className="group flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:rotate-12 transition-transform duration-500">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                                </svg>
                            </div>
                            <span className="text-xl font-black text-white uppercase tracking-tighter italic">
                                Ticket<span className="text-indigo-400">Booker</span>
                            </span>
                        </Link>
                    </div>
                    <div className="flex items-center space-x-6">
                        {user ? (
                            <>
                                <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/5 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    {user.name}
                                </div>

                                <div className="flex items-center gap-1">
                                    {user.role === 'admin' && (
                                        <Link to="/admin" className="text-slate-400 hover:text-white px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Admin</Link>
                                    )}
                                    {(user.role === 'organizer' || user.role === 'admin') && (
                                        <>
                                            <Link to="/venue" className="text-slate-400 hover:text-white px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Venue</Link>
                                            <Link to="/shows" className="text-slate-400 hover:text-white px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Shows</Link>
                                        </>
                                    )}
                                    <Link to="/dashboard" className="text-slate-400 hover:text-white px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Portal</Link>
                                </div>

                                <button
                                    onClick={handleLogout}
                                    className="p-2.5 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all duration-300 transform active:scale-90"
                                    title="Relinquish Session"
                                >
                                    <IoMdLogOut className="text-xl" />
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-slate-400 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all">Login</Link>
                                <Link to="/register" className="bg-white text-black px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-50 transition-all shadow-lg shadow-white/5">
                                    Create Account
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
