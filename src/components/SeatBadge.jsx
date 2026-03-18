import React from 'react';
import { motion } from 'framer-motion';

const SeatBadge = ({ availableSeats }) => {
  let badgeProps = {
    color: 'bg-red-500/20 text-red-400 border-red-500/50',
    text: 'Sold Out',
  };

  if (availableSeats > 20) {
    badgeProps = {
      color: 'bg-green-500/20 text-green-400 border-green-500/50',
      text: 'Available',
    };
  } else if (availableSeats > 0 && availableSeats <= 20) {
    badgeProps = {
      color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
      text: 'Filling Fast !',
    };
  }

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      key={availableSeats}
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeProps.color}`}
    >
      {badgeProps.text}
    </motion.div>
  );
};

export default SeatBadge;
