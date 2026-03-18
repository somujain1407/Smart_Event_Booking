import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Navigate, Link } from 'react-router-dom';
import Confetti from 'react-confetti';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';

const BookingSuccessPage = () => {
  const location = useLocation();
  const [showConfetti, setShowConfetti] = useState(true);
  const [windowDimensions, setWindowDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });
  const ticketRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setWindowDimensions({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    
    // Stop confetti after 5 seconds
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timer);
    };
  }, []);

  if (!location.state || !location.state.booking || !location.state.event) {
    return <Navigate to="/events" replace />;
  }

  const { booking, event } = location.state;

  const downloadTicket = () => {
    if (ticketRef.current) {
      html2canvas(ticketRef.current, { backgroundColor: '#13131a', scale: 2 }).then(canvas => {
        const link = document.createElement('a');
        link.download = `ticket-${booking.id}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      });
    }
  };

  const qrValue = JSON.stringify({
    bookingId: booking.id,
    eventId: event.id,
    name: booking.name,
    email: booking.email,
    quantity: booking.quantity
  });

  return (
    <div className="min-h-screen bg-background pt-24 pb-20 relative overflow-hidden flex flex-col items-center justify-center">
      {showConfetti && (
        <Confetti
          width={windowDimensions.width}
          height={windowDimensions.height}
          numberOfPieces={300}
          recycle={false}
          gravity={0.2}
          colors={['#6c63ff', '#ff6584', '#00ff88', '#ffffff']}
        />
      )}

      <motion.div
        initial={{ opacity: 0, scale: 0.5, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="w-full max-w-2xl px-4 z-10"
      >
        <div className="bg-cardAdmin p-8 md:p-10 rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(108,99,255,0.1)] mb-8">
          
          <div className="flex flex-col items-center justify-center text-center pb-8 border-b border-white/10">
            <motion.svg
              initial="hidden"
              animate="visible"
              className="w-24 h-24 mb-6"
              viewBox="0 0 100 100"
            >
              <motion.circle
                cx="50" cy="50" r="45"
                fill="none" stroke="#00ff88" strokeWidth="4"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, ease: "easeInOut" }}
              />
              <motion.path
                d="M 30 50 L 45 65 L 70 30"
                fill="transparent"
                stroke="#00ff88"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: 1, ease: "easeOut" }}
              />
            </motion.svg>
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-green-600 mb-2">
              🎉 Booking Confirmed!
            </h1>
            <p className="text-textSecondary text-lg">Your tickets have been securely reserved.</p>
          </div>

          <div className="py-8 space-y-4">
            <div className="flex justify-between items-center text-sm md:text-base border-b border-white/5 pb-3">
              <span className="text-textSecondary">Booking ID</span>
              <span className="text-white font-mono font-bold">#{booking.id}</span>
            </div>
            <div className="flex justify-between items-center text-sm md:text-base border-b border-white/5 pb-3">
              <span className="text-textSecondary">Event</span>
              <span className="text-white font-medium text-right max-w-[200px] truncate">{event.title}</span>
            </div>
            <div className="flex justify-between items-center text-sm md:text-base border-b border-white/5 pb-3">
              <span className="text-textSecondary">Date</span>
              <span className="text-white font-medium">{new Date(event.date).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between items-center text-sm md:text-base border-b border-white/5 pb-3">
              <span className="text-textSecondary">Location</span>
              <span className="text-white font-medium">{event.location}</span>
            </div>
            <div className="flex justify-between items-center text-sm md:text-base border-b border-white/5 pb-3">
              <span className="text-textSecondary">Name</span>
              <span className="text-white font-medium">{booking.name}</span>
            </div>
            <div className="flex justify-between items-center text-sm md:text-base border-b border-white/5 pb-3">
              <span className="text-textSecondary">Email</span>
              <span className="text-white font-medium">{booking.email}</span>
            </div>
            <div className="flex justify-between items-center text-sm md:text-base border-b border-white/5 pb-3">
              <span className="text-textSecondary">Quantity</span>
              <span className="text-white font-medium">{booking.quantity} Tickets</span>
            </div>
            <div className="flex justify-between items-center text-sm md:text-base border-b border-white/5 pb-3">
              <span className="text-textSecondary">Total Paid</span>
              <span className="text-primary font-bold text-lg">₹{parseFloat(booking.total_amount).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center text-sm md:text-base pt-2">
              <span className="text-textSecondary">Status</span>
              <span className="px-3 py-1 bg-green-500/20 text-green-400 border border-green-500/50 rounded-full font-medium text-xs">
                ✅ Confirmed
              </span>
            </div>
          </div>

          <div 
            ref={ticketRef} 
            className="mt-6 border-2 border-dashed border-white/20 rounded-xl p-6 relative overflow-hidden bg-cardAdmin"
            style={{ 
              background: 'radial-gradient(circle at top left, transparent 15px, #13131A 0) top left, radial-gradient(circle at top right, transparent 15px, #13131A 0) top right, radial-gradient(circle at bottom left, transparent 15px, #13131A 0) bottom left, radial-gradient(circle at bottom right, transparent 15px, #13131A 0) bottom right',
              backgroundSize: '50% 50%',
              backgroundRepeat: 'no-repeat'
            }}
          >
            <div className="text-center">
              <p className="text-xs text-textSecondary tracking-widest mb-4">ADMIT ONE</p>
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wider">{event.title}</h3>
              <div className="inline-block bg-white p-4 rounded-xl shadow-lg">
                <QRCodeSVG value={qrValue} size={180} level="H" />
              </div>
              <p className="text-xs text-textSecondary mt-6">Present this QR code at the entrance</p>
            </div>
          </div>

          <div className="mt-8">
            <button 
              onClick={downloadTicket}
              className="w-full py-4 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium rounded-xl transition-all flex items-center justify-center"
            >
              <span className="mr-2 text-xl">📥</span> Download QR Ticket
            </button>
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <Link to="/events" className="px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-opacity-90 transition-all flex items-center">
             🎫 Book Another
          </Link>
          <Link to="/" className="px-6 py-3 bg-transparent border border-white/20 text-white font-medium rounded-lg hover:bg-white/5 transition-all flex items-center">
            🏠 Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default BookingSuccessPage;
