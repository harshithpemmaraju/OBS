import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { motion } from 'framer-motion';

const RazorpayApp = () => {
    const { bookingId } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [qrCodeUrl, setQrCodeUrl] = useState('');

    useEffect(() => {
        if (!bookingId) return;
        fetchBooking();
    }, [bookingId]);

    const fetchBooking = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const res = await axios.get(`http://localhost:5001/api/bookings/${bookingId}`, config);
            setBooking(res.data);

            // Generate a demo UPI QR Code
            const upiId = "pay.obs@razorpay";
            const name = "TicketBooker";
            const amount = res.data.totalAmount;
            const upiUrl = `upi://pay?pa=${upiId}&pn=${name}&am=${amount}&cu=INR`;

            // Using a public QR generator for the demo appearance
            setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUrl)}`);

            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const handleConfirmPayment = async () => {
        setProcessing(true);
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            // We call the confirm endpoint directly for this simulated "Razorpay App"
            await axios.post('http://localhost:5001/api/bookings/confirm', {
                bookingId,
                // In a real app these would be returned by Razorpay
                razorpay_payment_id: `DEMO_PAY_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                razorpay_order_id: `ORDER_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                razorpay_signature: `SIM_SIG_${Math.random().toString(36).substr(2, 32)}`
            }, config);

            // Success - Redirect to Ticket
            navigate(`/ticket/${bookingId}`);
        } catch (error) {
            alert("Payment Processing Failed: " + (error.response?.data?.message || error.message));
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-[#1c2237] flex items-center justify-center text-white">Opening Payment App...</div>;
    if (!booking) return <div className="min-h-screen bg-[#1c2237] flex items-center justify-center text-white text-center p-6">Payment link invalid or expired.</div>;

    return (
        <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-4">
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="max-w-md w-full bg-white rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] overflow-hidden border border-gray-100"
            >
                {/* Brand Header */}
                <div className="bg-[#1c2237] p-6 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold">R</div>
                        <span className="text-white font-bold text-lg">Razorpay</span>
                    </div>
                    <div className="text-gray-400 text-xs font-mono">ID: {bookingId.slice(-8)}</div>
                </div>

                {/* Amount Section */}
                <div className="p-8 text-center bg-white">
                    <p className="text-gray-500 text-sm uppercase tracking-wider mb-2">Total Amount Payable</p>
                    <h2 className="text-4xl font-extrabold text-gray-900 mb-6">₹ {booking.totalAmount}.00</h2>

                    {/* Scanner Section */}
                    <div className="relative inline-block p-4 bg-white border-2 border-dashed border-blue-200 rounded-2xl mb-6">
                        <img
                            src={qrCodeUrl}
                            alt="Payment QR Code"
                            className="w-56 h-56 mx-auto rounded-lg"
                        />
                        <div className="mt-4 text-blue-600 font-semibold text-sm flex items-center justify-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                            Scan QR to Pay with Any UPI App
                        </div>
                    </div>

                    {/* App Logos Simulation */}
                    <div className="flex justify-center items-center gap-8 mb-8 grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
                        <img src="https://www.vectorlogo.zone/logos/google_pay/google_pay-icon.svg" alt="GPay" className="h-8 shadow-sm" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo.png" alt="UPI" className="h-6 shadow-sm" />
                        <img src="https://download.logo.wine/logo/PhonePe/PhonePe-Logo.wine.png" alt="PhonePe" className="h-10 shadow-sm" />
                    </div>

                    <div className="space-y-4">
                        <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 p-5 rounded-2xl text-left border border-blue-100 shadow-inner">
                            <div className="flex justify-between items-start mb-1">
                                <div>
                                    <div className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Paying For</div>
                                    <div className="font-bold text-gray-800 text-lg leading-tight truncate max-w-[180px]">{booking.showId?.movieId?.title}</div>
                                </div>
                                <div className="bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-md">
                                    {booking.selectedSeats.length} SEATS
                                </div>
                            </div>
                            <div className="text-xs text-blue-600/70 font-bold uppercase tracking-tighter mt-2">
                                {booking.selectedSeats.map(s => `${s.row}${s.number}`).join(' • ')}
                            </div>
                        </div>

                        {/* THE BUTTON BELOW THE SCANNER */}
                        <button
                            onClick={handleConfirmPayment}
                            disabled={processing}
                            className={`w-full py-4 rounded-2xl font-black text-white text-lg shadow-[0_12px_24px_rgba(37,99,235,0.4)] transition-all transform active:scale-[0.96] ${processing ? 'bg-blue-400 cursor-wait' : 'bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 hover:shadow-[0_15px_30px_rgba(37,99,235,0.5)]'}`}
                        >
                            {processing ? (
                                <div className="flex items-center justify-center gap-3">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    CONFIRMING...
                                </div>
                            ) : "PAY & BLOCK SEATS"}
                        </button>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-2">
                            Seats are blocked permanently after confirmation
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 bg-gray-50 text-center border-t border-gray-100">
                    <div className="flex items-center justify-center gap-2 text-gray-400 text-[10px]">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                        </svg>
                        PCI DSS COMPLIANT | SECURE ENCRYPTION
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default RazorpayApp;
