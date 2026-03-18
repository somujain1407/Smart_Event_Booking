import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const BookingModal = ({ isOpen, onClose, event, quantity }) => {
  const [formData, setFormData] = useState({ name: '', email: '', mobile: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const navigate = useNavigate();

  const totalAmount = event ? event.price * quantity : 0;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const validate = () => {
    if (!formData.name.trim()) return "Name connects us, please provide it.";
    if (!formData.email.includes('@')) return "A valid email is required for the ticket.";
    if (formData.mobile.length < 10) return "Please provide a valid 10-digit mobile number.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/api/bookings', {
        event_id: event.id,
        quantity,
        ...formData
      });
      
      if (data.success) {
        navigate('/booking-success', {
          state: {
            booking: data.booking,
            event: event
          }
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Not enough seats.');
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <React.Fragment>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 transition-opacity"
          />
          
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-x-0 bottom-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 w-full sm:max-w-md bg-cardAdmin rounded-t-2xl sm:rounded-2xl border border-white/10 p-6 z-50 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Confirm Booking</h2>
                <p className="text-sm text-textSecondary line-clamp-1">{event.title}</p>
                <p className="text-xs text-secondary mt-1">
                  {new Date(event.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
              <button 
                onClick={onClose}
                className="text-textSecondary hover:text-white bg-white/5 p-2 rounded-full transition-colors"
              >
                ✕
              </button>
            </div>

            <motion.form 
              onSubmit={handleSubmit}
              animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-textSecondary mb-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full bg-background border ${error && !formData.name ? 'border-red-500' : 'border-white/10'} rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-colors`}
                  placeholder="John Doe"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-textSecondary mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full bg-background border ${error && formData.email && !formData.email.includes('@') ? 'border-red-500' : 'border-white/10'} rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-colors`}
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-textSecondary mb-1">Mobile</label>
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  className={`w-full bg-background border ${error && formData.mobile && formData.mobile.length < 10 ? 'border-red-500' : 'border-white/10'} rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-colors`}
                  placeholder="9876543210"
                />
              </div>

              <div className="bg-background/50 p-4 rounded-lg mt-6 border border-white/5">
                <div className="flex justify-between text-sm text-textSecondary mb-2">
                  <span>Quantity</span>
                  <span className="text-white font-medium">{quantity} Tickets</span>
                </div>
                <div className="flex justify-between text-base font-bold text-white">
                  <span>Total Amount</span>
                  <span className="text-primary">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {error && (
                <div className="text-red-400 text-sm py-2 px-3 bg-red-400/10 rounded-lg border border-red-400/20">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:bg-opacity-90 text-white font-bold py-3 rounded-lg mt-2 transition-all flex justify-center items-center disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  `Pay ₹${totalAmount.toLocaleString('en-IN')}`
                )}
              </button>
            </motion.form>
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
};

export default BookingModal;
