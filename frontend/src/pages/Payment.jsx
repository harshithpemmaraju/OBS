import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { motion } from 'framer-motion';

const Payment = () => {
    const { bookingId } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds

    useEffect(() => {
        if (!bookingId) return;
        fetchBooking();
    }, [bookingId]);

    const fetchBooking = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const res = await axios.get(`http://localhost:5001/api/bookings/${bookingId}`, config);
            setBooking(res.data);

            // Calculate time left based on server expiry
            const expiry = new Date(res.data.expiresAt).getTime();
            const now = new Date().getTime();
            const diff = Math.floor((expiry - now) / 1000);
            setTimeLeft(diff > 0 ? diff : 0);

            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    // Timer Logic
    useEffect(() => {
        if (!booking || timeLeft <= 0) return;

        const interval = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [booking, timeLeft]);

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePayment = async () => {
        setProcessing(true);
        try {
            const res = await loadRazorpayScript();
            if (!res) {
                alert("Razorpay SDK failed to load. Are you online?");
                setProcessing(false);
                return;
            }

            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            // 1. Create Order on Backend
            const orderRes = await axios.post('http://localhost:5001/api/bookings/create-order', { bookingId }, config);
            const order = orderRes.data;

            const options = {
                key: "rzp_test_YourKeyHere", // Enter the Key ID generated from the Dashboard
                amount: order.amount,
                currency: "INR",
                name: "TicketBooker",
                description: `Movie Ticket for ${booking.showId?.movieId?.title}`,
                order_id: order.id,
                handler: async (response) => {
                    try {
                        // 2. Confirm Payment on Backend
                        const payload = {
                            bookingId,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_signature: response.razorpay_signature,
                        };
                        await axios.post('http://localhost:5001/api/bookings/confirm', payload, config);
                        navigate(`/ticket/${bookingId}`);
                    } catch (error) {
                        alert("Verification Failed: " + (error.response?.data?.message || error.message));
                    }
                },
                prefill: {
                    name: user.name,
                    email: user.email,
                },
                theme: {
                    color: "#4F46E5",
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
            setProcessing(false);
        } catch (error) {
            alert('Payment Initiation Failed: ' + (error.response?.data?.message || 'Unknown error'));
            setProcessing(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">Loading payment details...</div>;
    if (!booking) return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">Booking not found</div>;

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="max-w-md w-full bg-white rounded-xl shadow-2xl overflow-hidden"
            >
                {/* Header */}
                <div className="bg-indigo-600 p-6 text-white text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-50 text-xs">ID: {booking._id.slice(-6)}</div>
                    <h2 className="text-2xl font-bold mb-1">Confirm Payment</h2>
                    <p className="opacity-90">Complete your purchase to secure seats</p>

                    {timeLeft > 0 ? (
                        <div className="mt-4 inline-block bg-indigo-800 px-4 py-1 rounded-full text-sm font-mono">
                            Time Left: {formatTime(timeLeft)}
                        </div>
                    ) : (
                        <div className="mt-4 inline-block bg-red-600 px-4 py-1 rounded-full text-sm font-bold">
                            SESSION EXPIRED
                        </div>
                    )}
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                    <div className="flex justify-between border-b pb-2">
                        <span className="text-gray-500">Movie</span>
                        <span className="font-semibold text-gray-800">{booking.showId?.movieId?.title || 'Unknown Movie'}</span>
                    </div>

                    <div className="flex justify-between border-b pb-2">
                        <span className="text-gray-500">Seats</span>
                        <span className="font-semibold text-gray-800">
                            {booking.selectedSeats.map(s => `${s.row}${s.number}`).join(', ')}
                        </span>
                    </div>

                    <div className="flex justify-between border-b pb-2">
                        <span className="text-gray-500">Amount</span>
                        <span className="font-bold text-xl text-green-600">₹ {booking.totalAmount}</span>
                    </div>

                    <div className="bg-gray-50 p-3 rounded text-xs text-gray-500">
                        <p>By clicking "Pay Now", you agree to our Terms & Conditions.</p>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 bg-gray-50 border-t">
                    <button
                        onClick={handlePayment}
                        disabled={timeLeft <= 0 || processing}
                        className={`w-full py-3 rounded-lg font-bold text-white transition shadow-lg flex justify-center items-center ${timeLeft <= 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
                    >
                        {processing ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Processing...
                            </>
                        ) : `Pay ₹ ${booking.totalAmount}`}
                    </button>
                    {/* Demo Payment Button */}
                    <button
                        onClick={async () => {
                            setProcessing(true);
                            try {
                                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                                await axios.post('http://localhost:5001/api/bookings/confirm', { bookingId }, config);
                                navigate(`/ticket/${bookingId}`);
                            } catch (e) {
                                alert("Demo Payment Failed: " + (e.response?.data?.message || e.message));
                                setProcessing(false);
                            }
                        }}
                        disabled={timeLeft <= 0 || processing}
                        className="w-full mt-4 py-2 rounded-lg font-semibold text-indigo-600 border border-indigo-600 hover:bg-indigo-50 transition"
                    >
                        Demo Pay (Skip Razorpay)
                    </button>

                    {timeLeft <= 0 && (
                        <button onClick={() => navigate('/')} className="w-full mt-3 text-indigo-600 text-sm font-semibold hover:underline">
                            Return to Home
                        </button>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default Payment;
