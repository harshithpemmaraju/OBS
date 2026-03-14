import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { motion } from 'framer-motion';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        const result = await login(email, password);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0F172A] relative overflow-hidden px-4 animate-mesh bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A]">
            {/* Animated Background Orbs */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    x: [0, 50, 0],
                    y: [0, 30, 0]
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 rounded-full blur-[120px]"
            ></motion.div>
            <motion.div
                animate={{
                    scale: [1.2, 1, 1.2],
                    x: [0, -50, 0],
                    y: [0, -30, 0]
                }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-cyan-600/10 rounded-full blur-[120px]"
            ></motion.div>

            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-md w-full relative z-10"
            >
                {/* Decorative Element */}
                <div className="absolute -top-12 -right-12 w-24 h-24 bg-indigo-500/10 rounded-3xl rotate-12 blur-xl animate-pulse"></div>
                <div className="absolute -bottom-12 -left-12 w-24 h-24 bg-cyan-500/10 rounded-3xl -rotate-12 blur-xl animate-pulse delay-700"></div>

                <div className="glass-card p-10 rounded-[2.5rem] relative overflow-hidden">
                    {/* Inner Glow */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>

                    <div className="mb-12 text-center relative">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.3 }}
                            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-3xl shadow-[0_15px_30px_rgba(79,70,229,0.4)] mb-8 transform hover:rotate-12 transition-transform duration-500"
                        >
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                            </svg>
                        </motion.div>
                        <h2 className="text-4xl font-black text-white tracking-tight mb-3 uppercase leading-none">Access Portal</h2>
                        <p className="text-slate-400 font-medium text-sm tracking-wide">
                            Secure authentication required
                        </p>
                    </div>

                    <form className="space-y-8" onSubmit={handleSubmit}>
                        <div className="space-y-5">
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-[0.25em] ml-2">Email Address</label>
                                <div className="relative group">
                                    <input
                                        type="email"
                                        required
                                        className="w-full bg-white/[0.03] border border-white/10 py-5 px-5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white/[0.07] transition-all duration-500 placeholder:text-white/20 text-base"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                    <div className="absolute inset-0 rounded-2xl border border-indigo-500/0 group-focus-within:border-indigo-500/30 pointer-events-none transition-all duration-500"></div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-[0.25em] ml-2">Password</label>
                                <div className="relative group">
                                    <input
                                        type="password"
                                        required
                                        className="w-full bg-white/[0.03] border border-white/10 py-5 px-5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white/[0.07] transition-all duration-500 placeholder:text-white/20 text-base"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                    <div className="absolute inset-0 rounded-2xl border border-indigo-500/0 group-focus-within:border-indigo-500/30 pointer-events-none transition-all duration-500"></div>
                                </div>
                            </div>
                        </div>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center"
                            >
                                Authentication Failed
                            </motion.div>
                        )}

                        <button
                            type="submit"
                            className="group relative w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 rounded-2xl shadow-[0_20px_40px_-10px_rgba(79,70,229,0.5)] transition-all duration-500 transform active:scale-[0.97] uppercase tracking-[0.2em] text-[11px] overflow-hidden"
                        >
                            <span className="relative z-10">Login</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                        </button>
                    </form>

                    <div className="mt-12 text-center pt-8 border-t border-white/5 relative">
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.15em]">
                            New Navigator?{' '}
                            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 transition-colors ml-2 hover:underline decoration-2 underline-offset-4">
                                Create Account
                            </Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
