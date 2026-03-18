import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
import api from '../utils/api';
import { useSocket } from '../hooks/useSocket';
import BookingModal from '../components/BookingModal';

const mapContainerStyle = {
  width: '100%',
  height: '300px',
  borderRadius: '0.75rem',
};
const defaultCenter = { lat: 40.7128, lng: -74.0060 }; // NYC fallback

const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mapCenter, setMapCenter] = useState(defaultCenter);

  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data } = await api.get(`/api/events/${id}`);
        if (data.success) {
          setEvent(data.event);
          // Simple Geocoding mock / basic fallback if true API needed
          // Realistically, you'd use Google Maps Geocoding API if you want
          // exact coordinates from a location string.
        }
      } catch (error) {
        console.error('Failed to fetch event', error);
        navigate('/events');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id, navigate]);

  useSocket((data) => {
    if (event && data.event_id === event.id && data.available_seats !== undefined) {
      setEvent(prev => ({ ...prev, available_seats: data.available_seats }));
      if (quantity > data.available_seats) {
        setQuantity(Math.max(1, data.available_seats));
      }
    }
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background pt-24 flex justify-center items-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!event) return null;

  const isSoldOut = event.available_seats === 0;
  const seatProgress = (event.available_seats / event.total_seats) * 100;
  let progressColor = 'bg-green-500';
  if (seatProgress < 50) progressColor = 'bg-yellow-500';
  if (seatProgress < 10) progressColor = 'bg-red-500';

  const handleQtyChange = (type) => {
    if (type === 'inc' && quantity < Math.min(10, event.available_seats)) {
      setQuantity(q => q + 1);
    } else if (type === 'dec' && quantity > 1) {
      setQuantity(q => q - 1);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* HERO BANNER */}
      <div className="relative h-[400px] md:h-[500px] overflow-hidden">
        <motion.div 
          className="absolute inset-0 w-full h-full"
          style={{ y: heroY }}
        >
          <img src={event.img} alt={event.title} className="w-full h-full object-cover" />
        </motion.div>
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent"></div>
        
        <motion.div 
          className="absolute bottom-0 left-0 right-0 p-6 md:p-12 max-w-7xl mx-auto"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{ opacity: heroOpacity }}
        >
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-white text-sm mb-4 border border-white/20">
            {event.location}
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-2 leading-tight">
            {event.title}
          </h1>
          <p className="text-xl md:text-2xl text-textSecondary">
            {new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* LEFT COLUMN */}
          <div className="lg:col-span-2 space-y-12">
            {/* Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-cardAdmin rounded-2xl p-6 border border-white/5">
              <div>
                <p className="text-textSecondary text-sm mb-1">Date</p>
                <p className="text-white font-medium">{new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
              </div>
              <div>
                <p className="text-textSecondary text-sm mb-1">Time</p>
                <p className="text-white font-medium">{new Date(event.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <div>
                <p className="text-textSecondary text-sm mb-1">Seats</p>
                <p className="text-white font-medium">{event.total_seats}</p>
              </div>
              <div>
                <p className="text-textSecondary text-sm mb-1">Price</p>
                <p className="text-white font-medium text-primary">₹{parseFloat(event.price).toLocaleString('en-IN')}</p>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">About the Event</h2>
              <div className="prose max-w-none text-textSecondary leading-relaxed whitespace-pre-wrap">
                {event.description}
              </div>
            </div>

            {/* Map */}
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Location</h2>
              <div className="border border-white/10 rounded-xl overflow-hidden shadow-lg">
                <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_KEY}>
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={mapCenter}
                    zoom={13}
                  >
                    <Marker position={mapCenter} />
                  </GoogleMap>
                </LoadScript>
              </div>
              <p className="text-textSecondary mt-3 font-medium flex items-center">
                <span className="mr-2">📍</span> {event.location}
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN (Sticky Booking Card) */}
          <div className="relative">
            <div className="sticky top-24 bg-cardAdmin rounded-2xl p-6 border border-white/10 shadow-xl shadow-black/50">
              <h3 className="text-xl font-bold text-white mb-6">Buy Tickets</h3>
              
              <div className="flex items-end justify-between mb-6 pb-6 border-b border-white/10">
                <div>
                  <p className="text-textSecondary text-sm mb-1">Price per ticket</p>
                  <p className="text-4xl font-extrabold text-white">
                    ₹{parseFloat(event.price).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {/* Seat Availability Tracker */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-textSecondary">Seat Availability</span>
                  <AnimatePresence mode="popLayout">
                    <motion.span 
                      key={event.available_seats}
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className={`text-sm font-bold ${event.available_seats <= 20 ? 'text-red-400' : 'text-green-400'}`}
                    >
                      {event.available_seats} Left
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div className="w-full bg-background rounded-full h-2.5 border border-white/5 overflow-hidden">
                  <motion.div 
                    className={`h-2.5 rounded-full ${progressColor}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${seatProgress}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  ></motion.div>
                </div>
              </div>

              {/* Quantity Selector */}
              {!isSoldOut && (
                <div className="mb-6">
                  <p className="text-sm font-medium text-textSecondary mb-3">Quantity</p>
                  <div className="flex items-center justify-between bg-background border border-white/10 rounded-lg p-2">
                    <button 
                      onClick={() => handleQtyChange('dec')}
                      disabled={quantity <= 1}
                      className="w-10 h-10 rounded-md bg-white/5 hover:bg-white/10 text-white disabled:opacity-50 flex items-center justify-center transition-colors"
                    >
                      −
                    </button>
                    <span className="text-xl font-bold text-white">{quantity}</span>
                    <button 
                      onClick={() => handleQtyChange('inc')}
                      disabled={quantity >= Math.min(10, event.available_seats)}
                      className="w-10 h-10 rounded-md bg-white/5 hover:bg-white/10 text-white disabled:opacity-50 flex items-center justify-center transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Total & Checkout */}
              {!isSoldOut && (
                <div className="flex justify-between items-center mb-6">
                  <span className="text-textSecondary">Total</span>
                  <AnimatePresence mode="popLayout">
                    <motion.span 
                      key={quantity * event.price}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-2xl font-bold text-primary"
                    >
                      ₹{(quantity * event.price).toLocaleString('en-IN')}
                    </motion.span>
                  </AnimatePresence>
                </div>
              )}

              <button
                onClick={() => setIsModalOpen(true)}
                disabled={isSoldOut}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-lg ${
                  isSoldOut 
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30 cursor-not-allowed shadow-none'
                    : 'bg-primary hover:bg-opacity-90 text-white hover:shadow-[0_0_20px_rgba(108,99,255,0.4)]'
                }`}
              >
                {isSoldOut ? 'Sold Out' : 'Continue to Book'}
              </button>
              
              <p className="text-center text-xs text-textSecondary mt-4">
                Secure transaction. No hidden fees.
              </p>
            </div>
          </div>

        </div>
      </div>

      <BookingModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        event={event} 
        quantity={quantity} 
      />
    </div>
  );
};

export default EventDetailsPage;
