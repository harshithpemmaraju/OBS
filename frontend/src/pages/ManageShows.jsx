import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FiEdit2, FiTrash2, FiPlus, FiClock } from 'react-icons/fi';

const ManageShows = () => {
    const { user } = useContext(AuthContext);
    const [movies, setMovies] = useState([]);
    const [halls, setHalls] = useState([]);
    const [selectedHall, setSelectedHall] = useState('');
    const [screens, setScreens] = useState([]);
    const [movieShows, setMovieShows] = useState({}); // { movieId: [shows] }

    const [showAddMovie, setShowAddMovie] = useState(false);
    const [editingMovie, setEditingMovie] = useState(null);
    const [editingShow, setEditingShow] = useState(null);
    const [isCustomGenre, setIsCustomGenre] = useState(false);
    const formatDuration = (totalMinutes) => {
        if (!totalMinutes) return '0hr 0min';
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        return `${hours}hr ${minutes}min`;
    };

    // Forms
    const [movieForm, setMovieForm] = useState({
        title: '', description: '', duration: '', genre: 'Action',
        language: 'English', releaseDate: '', poster: null // Change to null for file
    });

    const [showForm, setShowForm] = useState({
        movieId: '',
        screenId: '',
        showDate: '',
        showTime: '',
        period: 'AM',
        priceStandard: '150',
        pricePremium: '250'
    });

    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchMovies();
        fetchHalls();
    }, []);

    useEffect(() => {
        if (selectedHall) {
            fetchScreens(selectedHall);
            setShowForm(prev => ({ ...prev, screenId: '' }));
        } else {
            setScreens([]);
        }
    }, [selectedHall]);

    const fetchMovies = async () => {
        try {
            const res = await axios.get('http://localhost:5001/api/movies');
            setMovies(res.data);
            // Fetch shows for each movie
            res.data.forEach(movie => fetchShows(movie._id));
        } catch (error) { console.error(error); }
    };

    const fetchShows = async (movieId) => {
        try {
            const res = await axios.get(`http://localhost:5001/api/movies/${movieId}/shows`);
            setMovieShows(prev => ({ ...prev, [movieId]: res.data }));
        } catch (error) { console.error(error); }
    };

    const fetchHalls = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const res = await axios.get('http://localhost:5001/api/venue/halls', config);
            setHalls(res.data);
        } catch (error) { console.error(error); }
    };

    const fetchScreens = async (hallId) => {
        try {
            console.log('Frontend: Fetching screens for hallId:', hallId);
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const res = await axios.get(`http://localhost:5001/api/venue/screens/all/${hallId}`, config);
            console.log('Frontend: API Response for screens:', res.data);
            setScreens(res.data);
        } catch (error) {
            console.error('Frontend: Error fetching screens:', error);
        }
    };

    const handleAddMovie = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                    'Content-Type': 'multipart/form-data' // Required for file upload
                }
            };

            const formData = new FormData();
            formData.append('title', movieForm.title);
            formData.append('description', movieForm.description);
            formData.append('duration', movieForm.duration);
            formData.append('genre', movieForm.genre);
            formData.append('language', movieForm.language);
            formData.append('releaseDate', movieForm.releaseDate);
            if (movieForm.poster) {
                formData.append('poster', movieForm.poster);
            }

            if (editingMovie) {
                await axios.put(`http://localhost:5001/api/movies/${editingMovie._id}`, formData, config);
                setMessage('Success: Movie updated!');
            } else {
                await axios.post('http://localhost:5001/api/movies', formData, config);
                setMessage('Success: Movie added to library!');
            }
            fetchMovies();
            setShowAddMovie(false);
            setEditingMovie(null);
            setIsCustomGenre(false);
            setMovieForm({ title: '', description: '', duration: '', genre: 'Action', language: 'English', releaseDate: '', poster: null });
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Error: ' + (error.response?.data?.message || 'Could not save movie'));
        }
    };

    const handleScheduleShow = async (e) => {
        e.preventDefault();
        if (!showForm.movieId || !showForm.screenId) {
            setMessage('Error: Please select both a movie and a screen');
            return;
        }
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            // Convert 12h time + period to 24h for Date object
            let [hours, minutes] = showForm.showTime.split(':');
            hours = parseInt(hours);
            if (showForm.period === 'PM' && hours < 12) hours += 12;
            if (showForm.period === 'AM' && hours === 12) hours = 0;
            const time24 = `${hours.toString().padStart(2, '0')}:${minutes}`;

            const dateTime = new Date(`${showForm.showDate}T${time24}`);

            const payload = {
                movieId: showForm.movieId,
                screenId: showForm.screenId,
                showTime: dateTime,
                ticketPrice: {
                    Standard: parseInt(showForm.priceStandard),
                    Premium: parseInt(showForm.pricePremium)
                }
            };

            if (editingShow) {
                await axios.put(`http://localhost:5001/api/movies/shows/${editingShow._id}`, payload, config);
                setMessage('Success: Show updated!');
            } else {
                await axios.post('http://localhost:5001/api/movies/shows', payload, config);
                setMessage('Success: Show scheduled successfully!');
            }

            fetchShows(showForm.movieId);
            setEditingShow(null);
            setShowForm({ ...showForm, showDate: '', showTime: '', period: 'AM' });
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Error: ' + (error.response?.data?.message || 'Could not schedule show'));
        }
    };

    const handleDeleteMovie = async (movieId) => {
        if (!window.confirm("Are you sure? This will delete the movie and all its scheduled shows.")) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`http://localhost:5001/api/movies/${movieId}`, config);
            setMovies(movies.filter(m => m._id !== movieId));
            setMessage('Success: Movie removed');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Error: ' + (error.response?.data?.message || 'Could not delete movie'));
        }
    };

    const handleDeleteShow = async (showId, movieId) => {
        if (!window.confirm("Delete this show?")) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`http://localhost:5001/api/movies/shows/${showId}`, config);
            fetchShows(movieId);
            setMessage('Success: Show removed');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Error: Could not delete show');
        }
    };

    const startEditMovie = (movie) => {
        setEditingMovie(movie);
        const presets = [
            'Action', 'Adventure', 'Animation', 'Biography', 'Comedy',
            'Crime', 'Documentary', 'Drama', 'Family', 'Fantasy',
            'History', 'Horror', 'Horror-Comedy', 'Music', 'Musical',
            'Mystery', 'Romance', 'Rom-Com', 'Sci-Fi', 'Sport',
            'Superhero', 'Thriller', 'Psychological Thriller', 'War', 'Western'
        ];
        setIsCustomGenre(!presets.includes(movie.genre));
        setMovieForm({
            title: movie.title,
            description: movie.description,
            duration: movie.duration,
            genre: movie.genre,
            language: movie.language,
            releaseDate: movie.releaseDate ? movie.releaseDate.split('T')[0] : '',
            poster: null // Don't pre-fill file input
        });
        setShowAddMovie(true);
    };

    const startEditShow = (show) => {
        setEditingShow(show);
        const date = new Date(show.showTime);
        let h = date.getHours();
        const period = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        const time12 = `${h.toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;

        setShowForm({
            movieId: show.movieId._id || show.movieId,
            screenId: show.screenId._id || show.screenId,
            showDate: date.toISOString().split('T')[0],
            showTime: time12,
            period: period,
            priceStandard: show.ticketPrice.Standard,
            pricePremium: show.ticketPrice.Premium
        });
        // Set Hall for screen selection context
        if (show.screenId.hallId) {
            setSelectedHall(show.screenId.hallId._id || show.screenId.hallId);
        }
    };

    const cancelEdit = () => {
        setEditingMovie(null);
        setEditingShow(null);
        setIsCustomGenre(false);
        setMovieForm({ title: '', description: '', duration: '', genre: 'Action', language: 'English', releaseDate: '', poster: null });
        setShowForm({ movieId: '', screenId: '', showDate: '', showTime: '', period: 'AM', priceStandard: '150', pricePremium: '250' });
        setShowAddMovie(false);
    };

    return (
        <div className="min-h-screen bg-[#0D1117] text-slate-200 selection:bg-indigo-500/30 pb-20 relative overflow-hidden">
            <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
                    <span className="inline-block px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[9px] font-black rounded-full uppercase tracking-[0.3em] mb-4">
                        Control Center
                    </span>
                    <h1 className="text-5xl font-black text-white tracking-tighter italic uppercase leading-none">Command & <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-400">Library</span></h1>
                    <p className="text-slate-500 text-sm mt-4 font-medium max-w-xl">Curate your cinematic universe by managing titles and orchestrating global schedules in real-time.</p>
                </motion.div>

                {message && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="fixed top-24 right-8 z-[100] bg-white/5 backdrop-blur-3xl border-l-4 border-emerald-500 p-6 rounded-2xl shadow-2xl max-w-md">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-500">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest leading-none mb-1">Status Synchronized</p>
                                <p className="text-sm font-bold text-white leading-tight">{message}</p>
                            </div>
                        </div>
                    </motion.div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-12 xl:col-span-7 space-y-8">
                        <div className="glass-card rounded-[3rem] border border-white/5 p-10 bg-white/[0.02]">
                            <div className="flex justify-between items-center mb-10">
                                <div>
                                    <h2 className="text-2xl font-black text-white italic uppercase tracking-wider">Movie Archive</h2>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Foundational Database</p>
                                </div>
                                <div className="flex gap-3">
                                    {(editingMovie || showAddMovie) && (
                                        <button onClick={cancelEdit} className="px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] bg-red-500/10 text-red-500">Cancel</button>
                                    )}
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setShowAddMovie(!showAddMovie)}
                                        className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${showAddMovie ? 'bg-white/10 text-white' : 'bg-indigo-600 text-white shadow-[0_10px_20px_rgba(79,70,229,0.3)]'}`}
                                    >
                                        {editingMovie ? 'Editing Mode' : showAddMovie ? 'View Directory' : 'Initialize Entry'}
                                    </motion.button>
                                </div>
                            </div>

                            <AnimatePresence>
                                {showAddMovie && (
                                    <motion.form initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} onSubmit={handleAddMovie} className="mb-12 space-y-5 overflow-hidden border border-white/10 p-8 rounded-[2.5rem] bg-indigo-500/[0.03]">
                                        <div className="grid grid-cols-1 gap-5">
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4">Title</label>
                                                <input type="text" placeholder="Designation Name" required className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600 text-white" value={movieForm.title} onChange={e => setMovieForm({ ...movieForm, title: e.target.value })} />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4">Description</label>
                                                <textarea placeholder="Synoptic Overview" required rows="3" className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600 text-white" value={movieForm.description} onChange={e => setMovieForm({ ...movieForm, description: e.target.value })} />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4">Chronometry (Hours & Min)</label>
                                                <div className="flex gap-2">
                                                    <input type="number" placeholder="Hours" className="w-1/2 bg-white/5 border border-white/10 p-4 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white" value={movieForm.duration ? Math.floor(movieForm.duration / 60) : ''} onChange={e => {
                                                        const h = parseInt(e.target.value) || 0;
                                                        const m = movieForm.duration ? (movieForm.duration % 60) : 0;
                                                        setMovieForm({ ...movieForm, duration: h * 60 + m });
                                                    }} />
                                                    <input type="number" placeholder="Min" className="w-1/2 bg-white/5 border border-white/10 p-4 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white" value={movieForm.duration ? (movieForm.duration % 60) : ''} onChange={e => {
                                                        const m = parseInt(e.target.value) || 0;
                                                        const h = movieForm.duration ? Math.floor(movieForm.duration / 60) : 0;
                                                        setMovieForm({ ...movieForm, duration: h * 60 + m });
                                                    }} />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center ml-4">
                                                    <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Genre Class</label>
                                                    <button type="button" onClick={() => setIsCustomGenre(!isCustomGenre)} className="text-[8px] font-black text-indigo-500 uppercase tracking-widest hover:text-indigo-400 transition-colors">
                                                        {isCustomGenre ? '[ Use Preset ]' : '[ Custom Edit ]'}
                                                    </button>
                                                </div>
                                                {isCustomGenre ? (
                                                    <input type="text" placeholder="Enter Custom Genre" required className="w-full bg-white/5 border border-indigo-500/30 p-4 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white placeholder:text-slate-600" value={movieForm.genre} onChange={e => setMovieForm({ ...movieForm, genre: e.target.value })} />
                                                ) : (
                                                    <select required className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white cursor-pointer" value={movieForm.genre} onChange={e => setMovieForm({ ...movieForm, genre: e.target.value })}>
                                                        {[
                                                            'Action', 'Adventure', 'Animation', 'Biography', 'Comedy',
                                                            'Crime', 'Documentary', 'Drama', 'Family', 'Fantasy',
                                                            'History', 'Horror', 'Horror-Comedy', 'Music', 'Musical',
                                                            'Mystery', 'Romance', 'Rom-Com', 'Sci-Fi', 'Sport',
                                                            'Superhero', 'Thriller', 'Psychological Thriller', 'War', 'Western'
                                                        ].sort().map(g => <option key={g} value={g} className="bg-[#0D1117]">{g}</option>)}
                                                    </select>
                                                )}
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4">Communication (Language)</label>
                                                <select required className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white cursor-pointer" value={movieForm.language} onChange={e => setMovieForm({ ...movieForm, language: e.target.value })}>
                                                    {['Telugu', 'English', 'Hindi', 'Tamil', 'Malayalam', 'Kannada'].sort().map(l => <option key={l} value={l} className="bg-[#0D1117]">{l}</option>)}
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4">Launch Sequence (Rel Date)</label>
                                                <input type="date" required className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white" value={movieForm.releaseDate} onChange={e => setMovieForm({ ...movieForm, releaseDate: e.target.value })} />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4">Visual Identifier (Physical Upload)</label>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                required={!editingMovie}
                                                className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white file:bg-indigo-600 file:border-none file:px-4 file:py-2 file:rounded-xl file:text-[10px] file:font-black file:uppercase file:text-white file:mr-4 file:cursor-pointer"
                                                onChange={e => setMovieForm({ ...movieForm, poster: e.target.files[0] })}
                                            />
                                            {editingMovie && !movieForm.poster && <p className="text-[8px] text-slate-500 ml-4">Leave empty to keep current poster</p>}
                                        </div>
                                        <button type="submit" className="w-full bg-white text-black py-5 rounded-2xl font-black text-[11px] uppercase tracking-[0.3em] hover:scale-[1.02] active:scale-95 transition-all shadow-[0_20px_40px_rgba(255,255,255,0.05)]">
                                            {editingMovie ? 'Apply Updates' : 'Register Entry'}
                                        </button>
                                    </motion.form>
                                )}
                            </AnimatePresence>

                            <div className="space-y-8 max-h-[1000px] overflow-y-auto pr-4 scrollbar-hide">
                                {movies.length === 0 ? (
                                    <div className="py-20 text-center flex flex-col items-center gap-4">
                                        <div className="w-16 h-1 w-1 bg-white/5"></div>
                                        <p className="text-slate-600 font-black uppercase tracking-[0.5em] italic text-[10px]">Matrix Empty</p>
                                    </div>
                                ) : (
                                    movies.map((movie, idx) => (
                                        <motion.div key={movie._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.05 }} className="space-y-4">
                                            <div className="group relative flex gap-6 p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all duration-500">
                                                <div className="relative shrink-0">
                                                    <div className="absolute -inset-1 bg-indigo-500/10 rounded-2xl blur group-hover:bg-indigo-500/20 transition duration-500"></div>
                                                    <img
                                                        src={movie.poster.startsWith('http') ? movie.poster : `http://localhost:5001/${movie.poster.replace(/\\/g, '/')}`}
                                                        alt={movie.title}
                                                        className="relative w-20 h-28 object-cover rounded-2xl shadow-2xl transition duration-500 group-hover:scale-105"
                                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster'; }}
                                                    />
                                                </div>
                                                <div className="flex-1 min-w-0 py-1">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div>
                                                            <h4 className="font-black text-white italic uppercase tracking-tight text-xl truncate group-hover:text-indigo-400 transition-colors leading-none">{movie.title}</h4>
                                                            <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-2">{movie.language} • {movie.genre}</p>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <motion.button whileHover={{ scale: 1.1, color: '#818cf8' }} onClick={() => startEditMovie(movie)} className="text-white/20 p-2 rounded-full hover:bg-indigo-500/10 transition-colors"><FiEdit2 className="w-4 h-4" /></motion.button>
                                                            <motion.button whileHover={{ scale: 1.1, color: '#ef4444' }} onClick={() => handleDeleteMovie(movie._id)} className="text-white/20 p-2 rounded-full hover:bg-red-500/10 transition-colors"><FiTrash2 className="w-4 h-4" /></motion.button>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <div className="px-3 py-1 bg-white/5 rounded-lg border border-white/5 text-[9px] font-black text-slate-400 uppercase tracking-tighter italic">ID: {movie._id.slice(-6)}</div>
                                                        <div className="px-3 py-1 bg-white/5 rounded-lg border border-white/5 text-[9px] font-black text-slate-400 uppercase tracking-tighter italic">{formatDuration(movie.duration)}</div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Scheduled Shows List */}
                                            <div className="ml-10 space-y-2">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <FiClock className="text-indigo-500/50 w-3 h-3" />
                                                    <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">Scheduled Timeline</span>
                                                </div>
                                                {movieShows[movie._id]?.length > 0 ? (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        {movieShows[movie._id].map(show => (
                                                            <div key={show._id} className="flex justify-between items-center p-4 bg-white/[0.01] border border-white/5 rounded-2xl hover:bg-white/[0.03] transition-all group">
                                                                <div>
                                                                    <div className="text-[10px] font-black text-white leading-none mb-1">
                                                                        {new Date(show.showTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
                                                                    </div>
                                                                    <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">
                                                                        {new Date(show.showTime).toLocaleDateString()} • {show.screenId?.name}
                                                                    </div>
                                                                </div>
                                                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                    <button onClick={() => startEditShow(show)} className="p-2 text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"><FiEdit2 className="w-3 h-3" /></button>
                                                                    <button onClick={() => handleDeleteShow(show._id, movie._id)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"><FiTrash2 className="w-3 h-3" /></button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="p-4 border border-dashed border-white/5 rounded-2xl text-center">
                                                        <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest italic">Temporal Void</span>
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-12 xl:col-span-5">
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card rounded-[3rem] border border-white/5 p-10 bg-white/[0.02] sticky top-32">
                            <div className="mb-10 flex justify-between items-start">
                                <div>
                                    <h2 className="text-2xl font-black text-white italic uppercase tracking-wider">Show Synchronizer</h2>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Timeline Management</p>
                                </div>
                                {editingShow && (
                                    <button onClick={cancelEdit} className="px-4 py-2 bg-red-500/10 text-red-500 text-[8px] font-black uppercase rounded-lg">Cancel Edit</button>
                                )}
                            </div>

                            <form onSubmit={handleScheduleShow} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4 italic">Select Target</label>
                                    <select required className="w-full bg-black/40 border border-white/10 p-5 rounded-3xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-white cursor-pointer" value={showForm.movieId} onChange={e => setShowForm({ ...showForm, movieId: e.target.value })}>
                                        <option value="" className="bg-[#0D1117]">-- MISSION SELECTION --</option>
                                        {movies.map(m => <option key={m._id} value={m._id} className="bg-[#0D1117]">{m.title.toUpperCase()}</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4 italic">Facility</label>
                                        <select required className="w-full bg-black/40 border border-white/10 p-5 rounded-3xl text-[11px] focus:ring-2 focus:ring-indigo-500 outline-none text-white cursor-pointer font-bold" value={selectedHall} onChange={e => setSelectedHall(e.target.value)}>
                                            <option value="" className="bg-[#0D1117]">-- HALL --</option>
                                            {halls.map(h => <option key={h._id} value={h._id} className="bg-[#0D1117]">{h.name.toUpperCase()}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4 italic">Interface</label>
                                        <select required className={`w-full bg-black/40 border ${screens.length === 0 && selectedHall ? 'border-red-500/50' : 'border-white/10'} p-5 rounded-3xl text-[11px] focus:ring-2 focus:ring-indigo-500 outline-none text-white cursor-pointer font-bold`} value={showForm.screenId} onChange={e => setShowForm({ ...showForm, screenId: e.target.value })} disabled={!selectedHall || screens.length === 0}>
                                            <option value="" className="bg-[#0D1117]">{!selectedHall ? '-- PENDING --' : screens.length === 0 ? '-- VOID --' : '-- SCREEN --'}</option>
                                            {screens.map(s => <option key={s._id} value={s._id} className="bg-[#0D1117]">{s.name.toUpperCase()}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4 italic">Temporal Date</label>
                                        <input type="date" required className="w-full bg-black/40 border border-white/10 p-5 rounded-3xl text-[11px] focus:ring-2 focus:ring-indigo-500 outline-none text-white font-bold" value={showForm.showDate} onChange={e => setShowForm({ ...showForm, showDate: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4 italic">Phase Time</label>
                                        <div className="flex gap-2">
                                            <input type="time" required className="flex-1 bg-black/40 border border-white/10 p-5 rounded-3xl text-[11px] focus:ring-2 focus:ring-indigo-500 outline-none text-white font-bold" value={showForm.showTime} onChange={e => setShowForm({ ...showForm, showTime: e.target.value })} />
                                            <select required className="bg-black/40 border border-white/10 p-5 rounded-3xl text-[11px] focus:ring-2 focus:ring-indigo-500 outline-none text-white font-bold cursor-pointer" value={showForm.period} onChange={e => setShowForm({ ...showForm, period: e.target.value })}>
                                                <option value="AM" className="bg-[#0D1117]">AM</option>
                                                <option value="PM" className="bg-[#0D1117]">PM</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4 italic">STD Credit</label>
                                        <input type="number" required className="w-full bg-black/40 border border-white/10 p-5 rounded-3xl text-[11px] focus:ring-2 focus:ring-indigo-500 outline-none text-white font-bold" value={showForm.priceStandard} onChange={e => setShowForm({ ...showForm, priceStandard: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-4 italic">PRM Credit</label>
                                        <input type="number" required className="w-full bg-black/40 border border-white/10 p-5 rounded-3xl text-[11px] focus:ring-2 focus:ring-indigo-500 outline-none text-white font-bold" value={showForm.pricePremium} onChange={e => setShowForm({ ...showForm, pricePremium: e.target.value })} />
                                    </div>
                                </div>
                                <motion.button whileHover={showForm.movieId && showForm.screenId ? { scale: 1.02 } : {}} whileTap={showForm.movieId && showForm.screenId ? { scale: 0.98 } : {}} type="submit" disabled={!showForm.movieId || !showForm.screenId} className={`w-full py-6 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.4em] transition-all shadow-2xl relative overflow-hidden ${!showForm.movieId || !showForm.screenId ? 'bg-white/5 text-slate-600 cursor-not-allowed border border-white/5' : 'bg-indigo-600 text-white shadow-indigo-500/20'}`}>
                                    <span className="relative z-10">{editingShow ? 'Update Broadcast' : 'Broadcast Schedule'}</span>
                                    {showForm.movieId && showForm.screenId && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-1000"></div>}
                                </motion.button>
                            </form>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageShows;
