import React, { useState, useEffect } from 'react';
import { motion, useScroll, useTransform, animate, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import EventCard from '../components/EventCard';

const TypewriterText = () => {
  const words = ["Concerts 🎵", "Tech Conferences 💻", "Sports 🏆", "Workshops 🎨"];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <span className="text-secondary inline-block min-w-[200px]">
      <motion.span
        key={index}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.5 }}
      >
        {words[index]}
      </motion.span>
    </span>
  );
};

const Counter = ({ from, to, suffix = "", duration = 2 }) => {
  const nodeRef = React.useRef(null);
  const inView = useInView(nodeRef, { once: true, margin: "-50px" });

  useEffect(() => {
    if (inView && nodeRef.current) {
      const controls = animate(from, to, {
        duration,
        onUpdate(value) {
          nodeRef.current.textContent = Math.round(value) + suffix;
        },
      });
      return () => controls.stop();
    }
  }, [from, to, duration, inView, suffix]);

  return <span ref={nodeRef} className="text-4xl md:text-5xl font-extrabold text-white">{from}{suffix}</span>;
};

const LandingPage = () => {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 300]);
  const opacity1 = useTransform(scrollY, [0, 500], [1, 0]);

  const [upcomingEvents, setUpcomingEvents] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await api.get('/api/events');
        if (data.success) {
          setUpcomingEvents(data.events.slice(0, 3));
        }
      } catch (error) {
        console.error('Failed to fetch events', error);
      }
    };
    fetchEvents();
  }, []);

  // Framer motion variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* SECTION 1 - HERO */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Animated Background Blobs */}
        <motion.div 
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/30 rounded-full mix-blend-screen filter blur-[100px] opacity-70"
          animate={{ x: [0, 100, 0], y: [0, -100, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        />
        <motion.div 
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full mix-blend-screen filter blur-[100px] opacity-70"
          animate={{ x: [0, -100, 0], y: [0, 100, 0], scale: [1, 1.5, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />

        <motion.div 
          className="relative z-10 text-center px-4 max-w-5xl mx-auto"
          style={{ y: y1, opacity: opacity1 }}
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-extrabold text-white tracking-tight leading-tight mb-6">
            Discover & Book <br className="hidden md:block" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
              Amazing Events
            </span>
          </motion.h1>
          
          <motion.p variants={itemVariants} className="text-xl md:text-2xl text-textSecondary mb-10 h-10">
            Your premium gateway to <TypewriterText />
          </motion.p>
          
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/events">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full sm:w-auto px-8 py-4 bg-primary text-white font-bold rounded-lg shadow-[0_0_20px_rgba(108,99,255,0.4)] hover:shadow-[0_0_30px_rgba(108,99,255,0.6)] transition-all"
              >
                Explore Events
              </motion.button>
            </Link>
            <Link to="/admin">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-primary/50 text-white font-bold rounded-lg hover:bg-primary/10 transition-all"
              >
                Admin Panel
              </motion.button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* SECTION 2 - FEATURES */}
      <section className="py-24 px-4 relative z-20 bg-background">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Why Choose EventFlow?</h2>
            <p className="text-textSecondary max-w-2xl mx-auto">Experience the most seamless ticket booking platform designed for the modern web.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: '🎫', title: 'Easy Booking', desc: 'Book tickets in seconds with our streamlined checkout process.' },
              { icon: '📍', title: 'Find Near You', desc: 'Filter events by city, date, and category to find exactly what you want.' },
              { icon: '⚡', title: 'Live Seats', desc: 'Real-time seat availability powered by Socket.IO for accurate bookings.' }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.2 }}
                whileHover={{ scale: 1.05, boxShadow: '0 0 25px rgba(108,99,255,0.2)' }}
                className="bg-cardAdmin/50 backdrop-blur-lg border border-primary/20 p-8 rounded-2xl"
              >
                <div className="text-4xl mb-6">{feature.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-textSecondary leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3 - UPCOMING EVENTS */}
      <section className="py-24 px-4 bg-cardAdmin/30 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Upcoming Events</h2>
              <p className="text-textSecondary">Don't miss out on these exclusive experiences.</p>
            </div>
            <Link to="/events" className="hidden md:flex items-center text-primary font-medium hover:text-secondary transition-colors">
              View All Events <span className="ml-2">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
            {upcomingEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
            {upcomingEvents.length === 0 && (
              <div className="col-span-full text-center text-textSecondary py-12">Loading upcoming events...</div>
            )}
          </div>
          
          <div className="md:hidden mt-8 text-center">
            <Link to="/events" className="inline-flex items-center text-primary font-medium hover:text-secondary transition-colors">
              View All Events <span className="ml-2">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 4 - STATS */}
      <section className="py-32 px-4 relative overflow-hidden bg-background">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent border-y border-primary/10"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div>
              <Counter from={0} to={500} suffix="+" />
              <p className="text-textSecondary mt-2 font-medium">Events Listed</p>
            </div>
            <div>
              <Counter from={0} to={10} suffix="K+" />
              <p className="text-textSecondary mt-2 font-medium">Happy Attendees</p>
            </div>
            <div>
              <Counter from={0} to={50} suffix="+" />
              <p className="text-textSecondary mt-2 font-medium">Cities Covered</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
