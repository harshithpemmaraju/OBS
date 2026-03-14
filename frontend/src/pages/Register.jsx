import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { motion } from 'framer-motion';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('customer');
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        const result = await register(name, email, password, role);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0F172A] relative overflow-hidden px-4 py-20 animate-mesh bg-gradient-to-br from-[#0F172A] via-[#2D1B4E] to-[#0F172A]">
            {/* Animated Background Orbs */}
            <motion.div
                animate={{
                    scale: [1, 1.3, 1],
                    rotate: [0, 90, 0]
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute top-[10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[120px]"
            ></motion.div>
            <motion.div
                animate={{
                    scale: [1.3, 1, 1.3],
                    rotate: [0, -90, 0]
                }}
                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                className="absolute bottom-[10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[120px]"
            ></motion.div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-lg w-full relative z-10"
            >
                <div className="glass-card p-10 rounded-[3rem] relative overflow-hidden">
                    {/* Decorative Border Glow */}
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>

                    <div className="mb-12 text-center relative">
                        <motion.div
                            initial={{ rotate: -180, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            transition={{ duration: 0.8, type: "spring" }}
                            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl shadow-[0_15px_30px_rgba(139,92,246,0.3)] mb-8"
                        >
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                            </svg>
                        </motion.div>
                        <h2 className="text-4xl font-black text-white tracking-tight mb-3 uppercase leading-none">Create Account</h2>
                        <p className="text-slate-400 font-medium text-sm tracking-wide">
                            Begin your cinematic journey
                        </p>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-1 gap-5">
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-purple-400 uppercase tracking-[0.25em] ml-2">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-white/[0.03] border border-white/10 p-4 rounded-2xl text-white outline-none focus:ring-2 focus:ring-purple-500/50 focus:bg-white/[0.07] transition-all duration-500 placeholder:text-white/10 text-sm"
                                    placeholder="Enter your name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-purple-400 uppercase tracking-[0.25em] ml-2">Email Address</label>
                                <input
                                    type="email"
                                    required
                                    className="w-full bg-white/[0.03] border border-white/10 p-4 rounded-2xl text-white outline-none focus:ring-2 focus:ring-purple-500/50 focus:bg-white/[0.07] transition-all duration-500 placeholder:text-white/10 text-sm"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-purple-400 uppercase tracking-[0.25em] ml-2">Safe Password</label>
                                <input
                                    type="password"
                                    required
                                    className="w-full bg-white/[0.03] border border-white/10 p-4 rounded-2xl text-white outline-none focus:ring-2 focus:ring-purple-500/50 focus:bg-white/[0.07] transition-all duration-500 placeholder:text-white/10 text-sm"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center"
                            >
                                Registration Error
                            </motion.div>
                        )}

                        <button
                            type="submit"
                            className="group relative w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black py-5 rounded-2xl shadow-[0_20px_40px_-10px_rgba(139,92,246,0.5)] transition-all duration-500 transform active:scale-[0.97] uppercase tracking-[0.2em] text-[11px] overflow-hidden"
                        >
                            <span className="relative z-10">Create Account</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                        </button>
                    </form>

                    <div className="mt-12 text-center pt-8 border-t border-white/5">
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.15em]">
                            Already Identified?{' '}
                            <Link to="/login" className="text-purple-400 hover:text-purple-300 transition-colors ml-2 hover:underline decoration-2 underline-offset-4">
                                Secure Login
                            </Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
