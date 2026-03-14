import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ManageVenue from './pages/ManageVenue';
import ManageShows from './pages/ManageShows';
import BookTicket from './pages/BookTicket';
import Payment from './pages/Payment';
import RazorpayApp from './pages/RazorpayApp';
import Ticket from './pages/Ticket';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 font-sans">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/venue" element={<ManageVenue />} />
            <Route path="/shows" element={<ManageShows />} />
            <Route path="/book/:movieId" element={<BookTicket />} />
            <Route path="/payment/:bookingId" element={<Payment />} />
            <Route path="/razorpay-app/:bookingId" element={<RazorpayApp />} />
            <Route path="/ticket/:bookingId" element={<Ticket />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
