import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const Home = () => {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredMovies = movies.filter(movie =>
        movie.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        movie.genre.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const sampleMovies = [
        {
            _id: 'sample1',
            title: 'Inception',
            genre: 'Sci-Fi / Action',
            language: 'English',
            poster: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1025&auto=format&fit=crop'
        },
        {
            _id: 'sample2',
            title: 'The Dark Knight',
            genre: 'Action / Crime',
            language: 'English',
            poster: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=1037&auto=format&fit=crop'
        },
        {
            _id: 'sample3',
            title: 'Interstellar',
            genre: 'Adventure / Drama',
            language: 'English',
            poster: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=1172&auto=format&fit=crop'
        },
        {
            _id: 'sample4',
            title: 'Avatar: The Way of Water',
            genre: 'Action / Sci-Fi',
            language: 'English',
            poster: 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=1170&auto=format&fit=crop'
        },
        {
            _id: 'sample5',
            title: 'Gladiator II',
            genre: 'Action / Drama',
            language: 'English',
            poster: 'https://images.unsplash.com/photo-1594908900066-3f47337549d8?q=80&w=1170&auto=format&fit=crop'
        }
    ];

    useEffect(() => {
        const fetchMovies = async () => {
            try {
                const res = await axios.get('http://localhost:5001/api/movies');
                if (res.data && res.data.length > 0) {
                    setMovies(res.data);
                } else {
                    setMovies(sampleMovies);
                }
                setLoading(false);
            } catch (error) {
                console.error('Error fetching movies:', error);
                setMovies(sampleMovies);
                setLoading(false);
            }
        };

        fetchMovies();
    }, []);

    return (
        <div className="bg-[#0D1117] min-h-screen text-slate-200 selection:bg-indigo-500/30">
            {/* Dynamic Hero Section */}
            <div className="relative overflow-hidden pt-36 pb-24 px-4 sm:px-6 lg:px-8 animate-mesh bg-gradient-to-br from-[#0D1117] via-[#161B22] to-[#0D1117]">
                {/* Background Decor */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-indigo-600/10 pointer-events-none"></div>

                <div className="max-w-7xl mx-auto text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] mb-8">
                            Premium Cinema Experience
                        </span>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="text-6xl sm:text-8xl font-black tracking-tighter mb-8 leading-[0.9] uppercase italic"
                    >
                        Redefining <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 animate-mesh bg-[length:200%_auto]">Cinematic</span> Booking
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="text-lg text-slate-400 mb-12 max-w-2xl mx-auto font-medium tracking-tight"
                    >
                        Immerse yourself in our next-generation ticketing platform.
                        Premium seats, instant delivery, and unparalleled security.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6, duration: 0.8 }}
                    >
                        <a href="#movies-grid" className="group relative inline-flex items-center gap-3 bg-white text-black px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all duration-500 shadow-[0_20px_40px_rgba(0,0,0,0.3)]">
                            Explore Catalog
                            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </a>
                    </motion.div>
                </div>
            </div>

            {/* Movies Grid */}
            <div id="movies-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
                <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                    <div>
                        <span className="text-indigo-500 font-black text-[10px] uppercase tracking-[0.4em] mb-2 block">Available Now</span>
                        <h2 className="text-5xl font-black text-white tracking-tighter uppercase italic">Curated Collection</h2>
                    </div>
                </div>

                <div className="relative mb-16 max-w-xl">
                    <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-indigo-500/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                    <input
                        type="text"
                        placeholder="SEARCH TITLES OR GENRES..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white/[0.03] border border-white/10 p-6 pl-14 rounded-3xl text-[10px] font-black uppercase tracking-[0.2em] focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600 text-white hover:bg-white/[0.05]"
                    />
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-96">
                        <div className="relative w-20 h-20">
                            <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-t-indigo-500 rounded-full animate-spin"></div>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                        {filteredMovies.length > 0 ? (
                            filteredMovies.map((movie, index) => (
                                <motion.div
                                    key={movie._id}
                                    initial={{ opacity: 0, y: 40 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: "-100px" }}
                                    transition={{ delay: index * 0.05, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                                    className="group relative aspect-[2/3] rounded-[2rem] overflow-hidden bg-slate-900 shadow-2xl transition-all duration-500 hover:scale-[1.02] hover:-translate-y-2"
                                >
                                    <img
                                        src={movie.poster.startsWith('http') ? movie.poster : `http://localhost:5001/${movie.poster.replace(/\\/g, '/')}`}
                                        alt={movie.title}
                                        className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-110 group-hover:blur-[2px] opacity-80 group-hover:opacity-100"
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/400x600?text=No+Poster'; }}
                                    />

                                    {/* Overlay Content */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-6">
                                        <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                                            <div className="flex gap-2 mb-3">
                                                <span className="px-2 py-0.5 bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 text-[8px] font-black rounded-full uppercase tracking-widest">{movie.genre.split(' / ')[0]}</span>
                                            </div>
                                            <h3 className="text-xl font-black text-white leading-tight uppercase italic mb-4 line-clamp-2">{movie.title}</h3>

                                            <Link
                                                to={movie._id.startsWith('sample') ? '/register' : `/book/${movie._id}`}
                                                className="inline-flex items-center justify-center w-full py-4 bg-white text-black rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all duration-300 transform active:scale-95 group-hover:shadow-[0_10px_20px_rgba(255,255,255,0.2)]"
                                            >
                                                {movie._id.startsWith('sample') ? 'Join to Access' : 'Secure Seat'}
                                            </Link>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="col-span-full py-20 text-center">
                                <p className="text-slate-500 font-black uppercase tracking-[0.5em] italic text-xs">No Cinematic Assets Found</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
