import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AdminContext } from '../context/AdminContext';
import api from '../utils/api';

const AdminDashboard = () => {
  const { isAdmin, loginAdmin, logoutAdmin } = useContext(AdminContext);
  const [adminKeyInput, setAdminKeyInput] = useState('');
  const [loginError, setLoginError] = useState(false);
  
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ events: 0, bookings: 0, revenue: 0, seatsLeft: 0 });
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [eventFormData, setEventFormData] = useState({
    title: '', description: '', location: '', date: '', total_seats: '', price: '', img: ''
  });

  const [bookingSearch, setBookingSearch] = useState('');

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [eventsRes, bookingsRes] = await Promise.all([
        api.get('/api/events'),
        api.get('/api/bookings')
      ]);

      if (eventsRes.data.success && bookingsRes.data.success) {
        const evs = eventsRes.data.events;
        const bks = bookingsRes.data.bookings;
        
        setEvents(evs);
        setBookings(bks);

        const rev = bks.filter(b => b.status === 'confirmed').reduce((sum, b) => sum + parseFloat(b.total_amount), 0);
        const seats = evs.reduce((sum, e) => sum + parseInt(e.available_seats), 0);

        setStats({
          events: evs.length,
          bookings: bks.length,
          revenue: rev,
          seatsLeft: seats
        });
      }
    } catch (error) {
      console.error('Failed to fetch admin data', error);
      if (error.response?.status === 401) {
        logoutAdmin();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    // Simulate simple check. The real check happens on the first API call via interceptor.
    // For local UX, we just save it. If API fails with 401, we log them out.
    if (adminKeyInput.length > 0) {
      loginAdmin(adminKeyInput);
      setLoginError(false);
    } else {
      setLoginError(true);
      setTimeout(() => setLoginError(false), 500);
    }
  };

  // --- EVENTS ---
  const handleEventSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEvent) {
        await api.put(`/api/events/${editingEvent.id}`, eventFormData);
      } else {
        await api.post('/api/events', eventFormData);
      }
      setIsEventModalOpen(false);
      setEditingEvent(null);
      fetchAdminData();
      // Optional: Add a toast notification here
    } catch (error) {
      console.error('Event save failed', error);
      alert(error.response?.data?.message || 'Failed to save event');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (window.confirm('Are you sure you want to delete this event? All associated bookings will be lost.')) {
      try {
        await api.delete(`/api/events/${id}`);
        fetchAdminData();
      } catch (error) {
        console.error('Failed to delete event', error);
      }
    }
  };

  const openEventModal = (event = null) => {
    if (event) {
      setEditingEvent(event);
      // format date for datetime-local input
      const dateStr = new Date(event.date).toISOString().slice(0, 16);
      setEventFormData({ ...event, date: dateStr });
    } else {
      setEditingEvent(null);
      setEventFormData({ title: '', description: '', location: '', date: '', total_seats: '', price: '', img: '' });
    }
    setIsEventModalOpen(true);
  };

  // --- BOOKINGS ---
  const handleCancelBooking = async (id) => {
    if (window.confirm('Are you sure you want to cancel this booking? This will restore seats.')) {
      try {
        await api.delete(`/api/bookings/${id}`);
        fetchAdminData();
      } catch (error) {
        console.error('Failed to cancel booking', error);
        alert(error.response?.data?.message || 'Failed to cancel booking');
      }
    }
  };

  const exportCSV = () => {
    const headers = ['ID', 'Event Name', 'Customer Name', 'Email', 'Mobile', 'Quantity', 'Total Amount', 'Date', 'Status'];
    const csvContent = [
      headers.join(','),
      ...bookings.map(b => [
        b.id, `"${b.event_title}"`, `"${b.name}"`, b.email, b.mobile, b.quantity, b.total_amount, new Date(b.booking_date).toLocaleDateString(), b.status
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `bookings_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex justify-center items-center px-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={loginError ? { x: [-10, 10, -10, 10, 0] } : { opacity: 1, scale: 1 }}
          className="bg-cardAdmin p-8 rounded-2xl border border-white/10 w-full max-w-md shadow-2xl"
        >
          <div className="text-center mb-8">
            <span className="text-4xl mb-4 block">🔒</span>
            <h2 className="text-2xl font-bold text-white">Admin Access</h2>
            <p className="text-textSecondary text-sm mt-2">Enter your admin key to proceed</p>
          </div>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              placeholder="Admin Key"
              value={adminKeyInput}
              onChange={(e) => setAdminKeyInput(e.target.value)}
              className={`w-full bg-background border ${loginError ? 'border-red-500' : 'border-white/10'} rounded-lg px-4 py-3 text-white mb-6 focus:outline-none focus:border-primary`}
            />
            <button type="submit" className="w-full bg-primary hover:bg-opacity-90 text-white font-bold py-3 rounded-lg transition-all">
              Enter Dashboard
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Filtered Bookings
  const filteredBookings = bookings.filter(b => 
    b.event_title.toLowerCase().includes(bookingSearch.toLowerCase()) ||
    b.name.toLowerCase().includes(bookingSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pt-16 flex font-sans">
      
      {/* SIDEBAR */}
      <div className="w-16 md:w-64 bg-cardAdmin border-r border-white/5 h-[calc(100vh-64px)] fixed flex flex-col justify-between overflow-y-auto">
        <div>
          <div className="p-4 md:p-6 mb-4 hidden md:block border-b border-white/5">
            <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Admin Panel</h2>
          </div>
          <nav className="space-y-2 p-2 md:p-4">
            {[
              { id: 'overview', icon: '📊', label: 'Overview' },
              { id: 'events', icon: '🎫', label: 'Events' },
              { id: 'bookings', icon: '📋', label: 'Bookings' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center p-3 rounded-lg transition-colors ${activeTab === tab.id ? 'bg-primary/20 text-primary' : 'text-textSecondary hover:bg-white/5'}`}
              >
                <span className="text-xl">{tab.icon}</span>
                <span className="ml-4 font-medium hidden md:block">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
        
        <div className="p-4">
          <button 
            onClick={logoutAdmin}
            className="w-full flex items-center justify-center md:justify-start p-3 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
          >
            <span className="text-xl">🚪</span>
            <span className="ml-4 font-medium hidden md:block">Logout</span>
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 ml-16 md:ml-64 p-4 md:p-8 overflow-x-hidden">
        
        {/* Topbar */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white capitalize">{activeTab}</h1>
          <div className="text-textSecondary text-sm hidden sm:block">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { title: 'Total Events', val: stats.events, icon: '🎫', color: 'bg-primary/20 text-primary' },
                    { title: 'Total Bookings', val: stats.bookings, icon: '📋', color: 'bg-blue-500/20 text-blue-400' },
                    { title: 'Total Revenue', val: `₹${stats.revenue.toLocaleString('en-IN')}`, icon: '💰', color: 'bg-green-500/20 text-green-400' },
                    { title: 'Seats Left', val: stats.seatsLeft, icon: '🪑', color: 'bg-yellow-500/20 text-yellow-400' },
                  ].map((s, i) => (
                    <div key={i} className="bg-cardAdmin p-6 rounded-2xl border border-white/5 flex items-center">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mr-4 ${s.color}`}>
                        {s.icon}
                      </div>
                      <div>
                        <p className="text-textSecondary text-sm mb-1">{s.title}</p>
                        <p className="text-2xl font-bold text-white">{s.val}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recent Bookings */}
                <div className="bg-cardAdmin rounded-2xl border border-white/5 overflow-hidden">
                  <div className="p-6 border-b border-white/5">
                    <h3 className="text-lg font-bold text-white">Recent Bookings</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-white/5 text-textSecondary text-sm">
                          <th className="p-4 rounded-tl-lg font-medium">ID</th>
                          <th className="p-4 font-medium">Event</th>
                          <th className="p-4 font-medium">Customer</th>
                          <th className="p-4 font-medium">Amount</th>
                          <th className="p-4 font-medium">Date</th>
                          <th className="p-4 rounded-tr-lg font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {bookings.slice(0, 5).map(b => (
                          <tr key={b.id} className="border-b border-white/5 hover:bg-white/5 transition-colors text-white">
                            <td className="p-4 font-mono">#{b.id}</td>
                            <td className="p-4 truncate max-w-[150px]">{b.event_title}</td>
                            <td className="p-4">{b.name}</td>
                            <td className="p-4">₹{parseFloat(b.total_amount).toLocaleString('en-IN')}</td>
                            <td className="p-4 text-textSecondary">{new Date(b.booking_date).toLocaleDateString()}</td>
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${b.status === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                {b.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {bookings.length === 0 && (
                          <tr><td colSpan="6" className="p-8 text-center text-textSecondary">No bookings found</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* EVENTS TAB */}
            {activeTab === 'events' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-white">Manage Events</h2>
                  <button onClick={() => openEventModal()} className="px-4 py-2 bg-primary hover:bg-opacity-90 text-white font-medium rounded-lg transition-colors flex items-center">
                    ➕ <span className="hidden sm:inline-block ml-2">Add New Event</span>
                  </button>
                </div>

                <div className="bg-cardAdmin rounded-2xl border border-white/5 overflow-hidden overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead>
                      <tr className="bg-white/5 text-textSecondary text-sm">
                        <th className="p-4 font-medium">Image</th>
                        <th className="p-4 font-medium">Title</th>
                        <th className="p-4 font-medium">Date</th>
                        <th className="p-4 font-medium">Location</th>
                        <th className="p-4 font-medium">Seats (Avail/Total)</th>
                        <th className="p-4 font-medium">Price</th>
                        <th className="p-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm text-white">
                      {events.map(e => (
                        <tr key={e.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-4">
                            <img src={e.img} alt={e.title} className="w-16 h-10 object-cover rounded" />
                          </td>
                          <td className="p-4 font-medium truncate max-w-[200px]" title={e.title}>{e.title}</td>
                          <td className="p-4 text-textSecondary">{new Date(e.date).toLocaleString()}</td>
                          <td className="p-4 text-textSecondary">{e.location}</td>
                          <td className="p-4">
                            <span className={e.available_seats === 0 ? 'text-red-400' : 'text-green-400'}>{e.available_seats}</span> / {e.total_seats}
                          </td>
                          <td className="p-4">₹{parseFloat(e.price).toLocaleString('en-IN')}</td>
                          <td className="p-4 text-right space-x-2">
                            <button onClick={() => openEventModal(e)} className="p-2 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded transition-colors" title="Edit">
                              ✏️
                            </button>
                            <button onClick={() => handleDeleteEvent(e.id)} className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded transition-colors" title="Delete">
                              🗑️
                            </button>
                          </td>
                        </tr>
                      ))}
                      {events.length === 0 && (
                        <tr><td colSpan="7" className="p-8 text-center text-textSecondary">No events found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* BOOKINGS TAB */}
            {activeTab === 'bookings' && (
              <div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                  <div className="relative w-full sm:w-64">
                    <span className="absolute left-3 top-2.5 text-textSecondary">🔍</span>
                    <input 
                      type="text" 
                      placeholder="Search event or name..." 
                      value={bookingSearch}
                      onChange={(e) => setBookingSearch(e.target.value)}
                      className="w-full bg-cardAdmin border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-primary transition-colors text-sm"
                    />
                  </div>
                  <button onClick={exportCSV} className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-medium rounded-lg transition-colors flex items-center whitespace-nowrap text-sm">
                    ⬇️ Export CSV
                  </button>
                </div>

                <div className="bg-cardAdmin rounded-2xl border border-white/5 overflow-hidden overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[1000px]">
                    <thead>
                      <tr className="bg-white/5 text-textSecondary text-sm">
                        <th className="p-4 font-medium">ID</th>
                        <th className="p-4 font-medium">Event Name</th>
                        <th className="p-4 font-medium">Customer</th>
                        <th className="p-4 font-medium">Email / Mobile</th>
                        <th className="p-4 font-medium text-center">Qty</th>
                        <th className="p-4 font-medium">Amount</th>
                        <th className="p-4 font-medium">Date</th>
                        <th className="p-4 font-medium">Status</th>
                        <th className="p-4 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm text-white">
                      {filteredBookings.map(b => (
                        <tr key={b.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-4 font-mono text-textSecondary">#{b.id}</td>
                          <td className="p-4 truncate max-w-[200px]" title={b.event_title}>{b.event_title}</td>
                          <td className="p-4 font-medium">{b.name}</td>
                          <td className="p-4 text-textSecondary text-xs">
                            <div>{b.email}</div>
                            <div>{b.mobile}</div>
                          </td>
                          <td className="p-4 text-center">{b.quantity}</td>
                          <td className="p-4">₹{parseFloat(b.total_amount).toLocaleString('en-IN')}</td>
                          <td className="p-4 text-textSecondary">{new Date(b.booking_date).toLocaleDateString()}</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${b.status === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                              {b.status}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            {b.status === 'confirmed' && (
                              <button 
                                onClick={() => handleCancelBooking(b.id)}
                                className="px-3 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded transition-colors text-xs font-medium"
                              >
                                🚫 Cancel
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {filteredBookings.length === 0 && (
                        <tr><td colSpan="9" className="p-8 text-center text-textSecondary">No bookings match search</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </motion.div>
        )}
      </div>

      {/* EVENT ADD/EDIT MODAL */}
      <AnimatePresence>
        {isEventModalOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-cardAdmin p-6 md:p-8 rounded-2xl border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white">{editingEvent ? 'Edit Event' : 'Add New Event'}</h3>
                <button onClick={() => setIsEventModalOpen(false)} className="text-textSecondary hover:text-white text-xl p-2">✕</button>
              </div>

              <form onSubmit={handleEventSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-textSecondary mb-1">Event Title</label>
                    <input required type="text" value={eventFormData.title} onChange={e => setEventFormData({...eventFormData, title: e.target.value})} className="w-full bg-background border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-textSecondary mb-1">Description</label>
                    <textarea required rows="3" value={eventFormData.description} onChange={e => setEventFormData({...eventFormData, description: e.target.value})} className="w-full bg-background border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-textSecondary mb-1">Location</label>
                    <input required type="text" value={eventFormData.location} onChange={e => setEventFormData({...eventFormData, location: e.target.value})} className="w-full bg-background border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-textSecondary mb-1">Date & Time</label>
                    <input required type="datetime-local" value={eventFormData.date} onChange={e => setEventFormData({...eventFormData, date: e.target.value})} className="w-full bg-background border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary" style={{colorScheme: 'dark'}} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-textSecondary mb-1">Total Seats</label>
                    <input required min="1" type="number" value={eventFormData.total_seats} onChange={e => setEventFormData({...eventFormData, total_seats: e.target.value})} className="w-full bg-background border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-textSecondary mb-1">Price (₹)</label>
                    <input required min="0" step="0.01" type="number" value={eventFormData.price} onChange={e => setEventFormData({...eventFormData, price: e.target.value})} className="w-full bg-background border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-textSecondary mb-1">Image URL</label>
                    <input required type="url" value={eventFormData.img} onChange={e => setEventFormData({...eventFormData, img: e.target.value})} placeholder="https://unsplash.com/..." className="w-full bg-background border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary" />
                  </div>
                </div>

                <div className="flex justify-end gap-4 mt-8 pt-4 border-t border-white/5">
                  <button type="button" onClick={() => setIsEventModalOpen(false)} className="px-6 py-2.5 rounded-lg border border-white/10 text-white font-medium hover:bg-white/5 transition-colors">Cancel</button>
                  <button type="submit" className="px-6 py-2.5 rounded-lg bg-primary text-white font-medium hover:bg-opacity-90 transition-colors">
                    Save Event
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default AdminDashboard;
