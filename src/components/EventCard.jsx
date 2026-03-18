import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import SeatBadge from './SeatBadge';

const EventCard = ({ event }) => {
  const isSoldOut = event.available_seats === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      whileHover={{ scale: 1.03, boxShadow: '0 0 20px rgba(108, 99, 255, 0.4)' }}
      transition={{ duration: 0.3 }}
      className="bg-cardAdmin rounded-xl overflow-hidden border border-white/5 flex flex-col h-full"
    >
      <div className="relative h-48 sm:h-56 overflow-hidden">
        <img 
          src={event.img} 
          alt={event.title} 
          className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
        />
        <div className="absolute top-3 right-3">
          <SeatBadge availableSeats={event.available_seats} />
        </div>
      </div>
      
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">{event.title}</h3>
          
          <div className="space-y-1.5 mb-4 text-sm text-textSecondary">
            <div className="flex items-center">
              <span className="mr-2 text-primary">📍</span>
              {event.location}
            </div>
            <div className="flex items-center">
              <span className="mr-2 text-primary">📅</span>
              {new Date(event.date).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
              })}
            </div>
          </div>
        </div>
        
        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
          <div className="text-xl font-bold text-white">
            ₹{parseFloat(event.price).toLocaleString('en-IN')}
          </div>
          
          <Link
            to={`/events/${event.id}`}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              isSoldOut 
                ? 'bg-gray-600 text-gray-300 cursor-not-allowed' 
                : 'bg-primary hover:bg-opacity-90 text-white'
            }`}
          >
            {isSoldOut ? 'Sold Out' : 'Book Now'}
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default EventCard;
