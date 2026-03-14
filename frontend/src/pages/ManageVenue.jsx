import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FiEdit2, FiTrash2, FiMapPin, FiHome, FiSettings, FiGrid, FiArrowRight } from 'react-icons/fi';

const ManageVenue = () => {
    const { user } = useContext(AuthContext);
    const [halls, setHalls] = useState([]);
    const [selectedHall, setSelectedHall] = useState(null);
    const [screens, setScreens] = useState([]);
    const [showAddHall, setShowAddHall] = useState(false);
    const [showAddScreen, setShowAddScreen] = useState(false);
    const [editingHall, setEditingHall] = useState(null);
    const [editingScreen, setEditingScreen] = useState(null);

    // Form States
    const [hallForm, setHallForm] = useState({ name: '', address: '', location: '' });
    const [screenForm, setScreenForm] = useState({ name: '', rows: 10, cols: 15, premiumRows: '' });

    // Status
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchHalls();
    }, []);

    useEffect(() => {
        if (selectedHall) {
            fetchScreens(selectedHall._id);
        }
    }, [selectedHall]);

    const fetchHalls = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const res = await axios.get('http://localhost:5001/api/venue/halls', config);
            setHalls(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchScreens = async (hallId) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const res = await axios.get(`http://localhost:5001/api/venue/screens/all/${hallId}`, config);
            setScreens(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleAddHall = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            if (editingHall) {
                const res = await axios.put(`http://localhost:5001/api/venue/halls/${editingHall._id}`, hallForm, config);
                setHalls(halls.map(h => h._id === res.data._id ? res.data : h));
                if (selectedHall?._id === editingHall._id) setSelectedHall(res.data);
                setMessage('Hall updated successfully!');
            } else {
                const res = await axios.post('http://localhost:5001/api/venue/halls', hallForm, config);
                setHalls([...halls, res.data]);
                setMessage('Hall added successfully!');
            }
            setShowAddHall(false);
            setEditingHall(null);
            setHallForm({ name: '', address: '', location: '' });
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Error processing hall');
        }
    };

    const handleDeleteHall = async (id) => {
        if (!window.confirm('Delete this hall and all its screens?')) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`http://localhost:5001/api/venue/halls/${id}`, config);
            setHalls(halls.filter(h => h._id !== id));
            if (selectedHall?._id === id) setSelectedHall(null);
            setMessage('Hall removed');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) { setMessage('Error deleting hall'); }
    };

    const handleAddScreen = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const premiumRowsArray = screenForm.premiumRows.split(',').map(r => parseInt(r.trim())).filter(n => !isNaN(n));
            const payload = {
                hallId: selectedHall._id,
                name: screenForm.name,
                rows: parseInt(screenForm.rows),
                cols: parseInt(screenForm.cols),
                premiumRows: premiumRowsArray
            };

            if (editingScreen) {
                const res = await axios.put(`http://localhost:5001/api/venue/screens/${editingScreen._id}`, payload, config);
                setScreens(screens.map(s => s._id === res.data._id ? res.data : s));
                setMessage('Screen updated!');
            } else {
                const res = await axios.post('http://localhost:5001/api/venue/screens', payload, config);
                setScreens([...screens, res.data]);
                setMessage('Screen added!');
            }
            setShowAddScreen(false);
            setEditingScreen(null);
            setScreenForm({ name: '', rows: 10, cols: 15, premiumRows: '' });
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Error processing screen');
        }
    };

    const handleDeleteScreen = async (id) => {
        if (!window.confirm('Delete this screen?')) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`http://localhost:5001/api/venue/screens/${id}`, config);
            setScreens(screens.filter(s => s._id !== id));
            setMessage('Screen removed');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) { setMessage('Error deleting screen'); }
    };

    const startEditHall = (hall) => {
        setEditingHall(hall);
        setHallForm({ name: hall.name, address: hall.address, location: hall.location });
        setShowAddHall(true);
    };

    const startEditScreen = (screen) => {
        setEditingScreen(screen);
        setScreenForm({
            name: screen.name,
            rows: screen.seatLayout.length,
            cols: screen.seatLayout[0].seats.length,
            premiumRows: screen.seatLayout
                .filter(row => row.seats.some(s => s.type === 'Premium'))
                .map((row, idx) => idx + 1)
                .join(', ')
        });
        setShowAddScreen(true);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Venue Management</h1>

            {message && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
                    <span className="block sm:inline">{message}</span>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Halls List */}
                <div className="bg-white shadow-xl rounded-2xl p-8 h-fit border border-gray-100">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">My Venues</h2>
                            <p className="text-sm text-gray-500">Manage your theater halls</p>
                        </div>
                        <button
                            onClick={() => setShowAddHall(!showAddHall)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-md ${showAddHall
                                ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                : 'bg-indigo-600 text-white hover:bg-indigo-700 transform hover:scale-105'
                                }`}
                        >
                            {showAddHall ? 'Close' : '+ New Hall'}
                        </button>
                    </div>

                    <AnimatePresence>
                        {showAddHall && (
                            <motion.form
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                onSubmit={handleAddHall}
                                className="mb-8 space-y-4 overflow-hidden bg-indigo-50 p-6 rounded-2xl border border-indigo-100 shadow-inner"
                            >
                                <h3 className="text-indigo-800 font-bold text-sm uppercase tracking-wider">{editingHall ? 'Edit Venue' : 'New Venue Details'}</h3>
                                <input
                                    type="text" placeholder="Theater Name (e.g. IMAX Central)" required
                                    className="w-full border-gray-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={hallForm.name} onChange={e => setHallForm({ ...hallForm, name: e.target.value })}
                                />
                                <input
                                    type="text" placeholder="Full Address" required
                                    className="w-full border-gray-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={hallForm.address} onChange={e => setHallForm({ ...hallForm, address: e.target.value })}
                                />
                                <input
                                    type="text" placeholder="City / Location" required
                                    className="w-full border-gray-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={hallForm.location} onChange={e => setHallForm({ ...hallForm, location: e.target.value })}
                                />
                                <div className="flex gap-2">
                                    <button type="submit" className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 shadow-lg transform transition active:scale-95">{editingHall ? 'Update Hall' : 'Create Hall'}</button>
                                    {editingHall && <button type="button" onClick={() => { setEditingHall(null); setShowAddHall(false); setHallForm({ name: '', address: '', location: '' }); }} className="bg-gray-200 text-gray-600 px-4 rounded-xl font-bold italic">X</button>}
                                </div>
                            </motion.form>
                        )}
                    </AnimatePresence>

                    <div className="space-y-3">
                        {halls.length === 0 ? (
                            <div className="text-center py-10 text-gray-400 italic">No halls found. Create your first one above.</div>
                        ) : (
                            halls.map(hall => (
                                <div
                                    key={hall._id}
                                    onClick={() => setSelectedHall(hall)}
                                    className={`group p-4 rounded-2xl cursor-pointer transition-all border-2 ${selectedHall?._id === hall._id ? 'bg-indigo-50 border-indigo-500 shadow-md' : 'bg-gray-50 border-transparent hover:border-gray-200 hover:bg-white'}`}
                                >
                                    <div className="flex justify-between items-center">
                                        <div className="flex-1 min-w-0">
                                            <div className="font-bold text-gray-900 truncate">{hall.name}</div>
                                            <div className="text-xs text-gray-500 mt-1 truncate">{hall.location}</div>
                                        </div>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                                            <button onClick={(e) => { e.stopPropagation(); startEditHall(hall); }} className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"><FiEdit2 /></button>
                                            <button onClick={(e) => { e.stopPropagation(); handleDeleteHall(hall._id); }} className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"><FiTrash2 /></button>
                                            <FiArrowRight className={`ml-2 ${selectedHall?._id === hall._id ? 'text-indigo-600' : 'text-gray-300'}`} />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Screens & Layout */}
                <div className="md:col-span-2">
                    {selectedHall ? (
                        <div className="bg-white shadow rounded-lg p-6">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-xl font-semibold text-gray-800">{selectedHall.name} - Screens</h2>
                                    <p className="text-sm text-gray-500">{selectedHall.address}</p>
                                </div>
                                <button
                                    onClick={() => setShowAddScreen(!showAddScreen)}
                                    className="bg-indigo-600 text-white px-3 py-1 rounded text-sm hover:bg-indigo-700 transition"
                                >
                                    {showAddScreen ? (editingScreen ? 'Cancel Edit' : 'Cancel') : '+ Add Screen'}
                                </button>
                            </div>

                            <AnimatePresence>
                                {showAddScreen && (
                                    <motion.form
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        onSubmit={handleAddScreen}
                                        className="mb-8 bg-gray-50 p-4 rounded border border-gray-200 overflow-hidden"
                                    >
                                        <h3 className="text-sm font-bold text-gray-700 mb-3">{editingScreen ? 'Modify Screen Configuration' : 'New Screen Configuration'}</h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <input
                                                type="text" placeholder="Screen Name (e.g. Screen 1)" required
                                                className="col-span-2 border p-2 rounded text-sm"
                                                value={screenForm.name} onChange={e => setScreenForm({ ...screenForm, name: e.target.value })}
                                            />
                                            <div>
                                                <label className="text-xs text-gray-500 block mb-1">Rows</label>
                                                <input
                                                    type="number" min="1" max="26" required
                                                    className="w-full border p-2 rounded text-sm"
                                                    value={screenForm.rows} onChange={e => setScreenForm({ ...screenForm, rows: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs text-gray-500 block mb-1">Seats per Row</label>
                                                <input
                                                    type="number" min="1" max="50" required
                                                    className="w-full border p-2 rounded text-sm"
                                                    value={screenForm.cols} onChange={e => setScreenForm({ ...screenForm, cols: e.target.value })}
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="text-xs text-gray-500 block mb-1">Premium Rows (e.g., 1, 2, 3) - Comma Separated</label>
                                                <input
                                                    type="text" placeholder="1, 2, 3"
                                                    className="w-full border p-2 rounded text-sm"
                                                    value={screenForm.premiumRows} onChange={e => setScreenForm({ ...screenForm, premiumRows: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <button type="submit" className="mt-4 w-full bg-indigo-600 text-white py-2 rounded text-sm hover:bg-indigo-700">{editingScreen ? 'Apply Structural Updates' : 'Generate Layout & Save'}</button>
                                    </motion.form>
                                )}
                            </AnimatePresence>

                            <div className="space-y-4">
                                {screens.length === 0 ? (
                                    <p className="text-gray-500 italic">No screens added yet.</p>
                                ) : (
                                    screens.map(screen => (
                                        <div key={screen._id} className="group border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all">
                                            <div className="flex justify-between items-center mb-4">
                                                <div>
                                                    <h3 className="font-black text-xl text-gray-900 uppercase italic tracking-tighter">{screen.name}</h3>
                                                    <div className="flex gap-2 mt-1">
                                                        <span className="text-[10px] font-black bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full uppercase italic">
                                                            {screen.totalSeats} Capacity
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => startEditScreen(screen)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"><FiEdit2 /></button>
                                                    <button onClick={() => handleDeleteScreen(screen._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"><FiTrash2 /></button>
                                                </div>
                                            </div>

                                            {/* Mini Visualizer */}
                                            <div className="mt-4 overflow-x-auto">
                                                <div className="text-center text-xs text-gray-400 mb-2 border-b-2 border-gray-300 w-1/2 mx-auto pb-1">SCREEN</div>
                                                <div className="min-w-max mx-auto p-2 bg-gray-50 rounded">
                                                    {screen.seatLayout.slice(0, 5).map((row, rIdx) => (
                                                        <div key={rIdx} className="flex justify-center gap-1 mb-1">
                                                            <span className="w-4 text-xs text-gray-400 flex items-center justify-center">{row.row}</span>
                                                            {row.seats.slice(0, 15).map((seat) => (
                                                                <div
                                                                    key={seat.number}
                                                                    className={`w-3 h-3 rounded-sm ${seat.type === 'Premium' ? 'bg-yellow-400' : 'bg-gray-400'}`}
                                                                    title={`Row ${row.row} Seat ${seat.number} (${seat.type})`}
                                                                ></div>
                                                            ))}
                                                            {row.seats.length > 15 && <span className="text-xs text-gray-400">...</span>}
                                                        </div>
                                                    ))}
                                                    {screen.seatLayout.length > 5 && <div className="text-center text-xs text-gray-400 mt-1">...and {screen.seatLayout.length - 5} more rows</div>}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 text-gray-400">
                            Select a hall to view details
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManageVenue;
