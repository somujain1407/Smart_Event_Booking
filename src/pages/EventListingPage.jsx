import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import EventCard from '../components/EventCard';
import { useSocket } from '../hooks/useSocket';

const EventListingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  const searchTerm = searchParams.get('search') || '';
  const locationTerm = searchParams.get('location') || '';
  const dateTerm = searchParams.get('date') || '';

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (searchTerm) query.append('search', searchTerm);
      if (locationTerm) query.append('location', locationTerm);
      if (dateTerm) query.append('date', dateTerm);

      const { data } = await api.get(`/api/events?${query.toString()}`);
      if (data.success) {
        setEvents(data.events);
        
        // Extract unique locations for dropdown if not already set or filtering
        if (!locationTerm && locations.length === 0) {
          const uniqueLocations = [...new Set(data.events.map(e => e.location))];
          setLocations(uniqueLocations);
        }
      }
    } catch (error) {
      console.error('Failed to fetch events', error);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, locationTerm, dateTerm]);

  useEffect(() => {
    // Debounce strategy implicitly handled by useEffect dependencies, but a timeout is better.
    const delayDebounceFn = setTimeout(() => {
      fetchEvents();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [fetchEvents]);

  // Handle Real-time socket updates
  useSocket((data) => {
    if (data.event_id && data.available_seats !== undefined) {
      setEvents((prevEvents) =>
        prevEvents.map((ev) =>
          ev.id === data.event_id ? { ...ev, available_seats: data.available_seats } : ev
        )
      );
    }
  });

  const updateFilters = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-4xl font-extrabold text-white mb-4">Explore Events</h1>
          <p className="text-textSecondary text-lg max-w-2xl">Find your next experience. Filter by keyword, city, or upcoming dates.</p>
        </div>

        {/* Filters Section (Sticky) */}
        <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-md py-4 mb-8 border-b border-white/5">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="w-full md:w-1/3 relative">
              <span className="absolute left-4 top-3 text-textSecondary">🔍</span>
              <input 
                type="text" 
                placeholder="Search events..." 
                value={searchTerm}
                onChange={(e) => updateFilters('search', e.target.value)}
                className="w-full bg-cardAdmin border border-white/10 rounded-lg pl-12 pr-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            
            <div className="w-full md:w-1/4">
              <select 
                value={locationTerm}
                onChange={(e) => updateFilters('location', e.target.value)}
                className="w-full bg-cardAdmin border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors appearance-none"
              >
                <option value="">All Locations</option>
                {locations.map((loc, i) => (
                  <option key={i} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <div className="w-full md:w-1/4">
              <input 
                type="date" 
                value={dateTerm}
                onChange={(e) => updateFilters('date', e.target.value)}
                className="w-full bg-cardAdmin border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                style={{ colorScheme: 'dark' }}
              />
            </div>

            <button 
              onClick={clearFilters}
              className="w-full md:w-auto px-6 py-3 bg-white/5 hover:bg-white/10 text-textSecondary hover:text-white rounded-lg transition-colors whitespace-nowrap"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse bg-cardAdmin rounded-xl h-[400px] border border-white/5"></div>
            ))}
          </div>
        ) : events.length > 0 ? (
          <motion.div 
            variants={{
              show: { transition: { staggerChildren: 0.1 } }
            }}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20 bg-cardAdmin rounded-2xl border border-white/5"
          >
            <div className="text-6xl mb-6">🏜️</div>
            <h3 className="text-2xl font-bold text-white mb-2">No events found</h3>
            <p className="text-textSecondary mb-6">Try adjusting your search or filters to find what you're looking for.</p>
            <button 
              onClick={clearFilters}
              className="px-6 py-3 bg-primary hover:bg-opacity-90 text-white font-medium rounded-lg transition-colors"
            >
              Clear all filters
            </button>
          </motion.div>
        )}

      </div>
    </div>
  );
};

export default EventListingPage;
