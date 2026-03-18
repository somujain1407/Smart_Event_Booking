import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const useSocket = (onSeatUpdate) => {
  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = io(URL);

    socketRef.current.on('connect', () => {
      console.log('Connected to socket server');
    });

    socketRef.current.on('seat_update', (data) => {
      if (onSeatUpdate) {
        onSeatUpdate(data);
      }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [onSeatUpdate]);

  return socketRef.current;
};
