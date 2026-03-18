const pool = require('../config/db');

// Create booking (Public)
exports.createBooking = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { event_id, name, email, mobile, quantity } = req.body;

    // 1. Fetch event and lock for update to prevent race conditions
    const [events] = await connection.execute(
      'SELECT price, available_seats FROM events WHERE id = ? FOR UPDATE', 
      [event_id]
    );

    if (events.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const event = events[0];

    // 2. Check seats
    if (event.available_seats < quantity) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Not enough seats available' });
    }

    // 3. Deduct seats
    await connection.execute(
      'UPDATE events SET available_seats = available_seats - ? WHERE id = ? AND available_seats >= ?',
      [quantity, event_id, quantity]
    );

    // 4. Calculate total amount
    const total_amount = quantity * event.price;

    // 5. Insert booking record
    const [result] = await connection.execute(
      'INSERT INTO bookings (event_id, name, email, mobile, quantity, total_amount) VALUES (?, ?, ?, ?, ?, ?)',
      [event_id, name, email, mobile, quantity, total_amount]
    );

    await connection.commit();

    const [newBooking] = await connection.execute('SELECT * FROM bookings WHERE id = ?', [result.insertId]);

    // 6. Emit Socket.IO event
    const newAvailableSeats = event.available_seats - quantity;
    const io = req.app.get('socketio');
    if (io) {
      io.emit('seat_update', { event_id, available_seats: newAvailableSeats });
    }

    res.status(201).json({ success: true, booking: newBooking[0] });
  } catch (error) {
    if (connection) await connection.rollback();
    next(error);
  } finally {
    if (connection) connection.release();
  }
};

// Get all bookings (Admin)
exports.getBookings = async (req, res, next) => {
  try {
    const query = `
      SELECT b.*, e.title as event_title, e.date as event_date
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      ORDER BY b.booking_date DESC
    `;
    const [bookings] = await pool.execute(query);
    res.status(200).json({ success: true, bookings });
  } catch (error) {
    next(error);
  }
};

// Get single booking (Admin)
exports.getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT b.*, e.title as event_title, e.location, e.date as event_date
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      WHERE b.id = ?
    `;
    const [bookings] = await pool.execute(query, [id]);
    
    if (bookings.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    
    res.status(200).json({ success: true, booking: bookings[0] });
  } catch (error) {
    next(error);
  }
};

// Cancel booking (Admin)
exports.cancelBooking = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // 1. Fetch booking
    const [bookings] = await connection.execute('SELECT event_id, quantity, status FROM bookings WHERE id = ? FOR UPDATE', [id]);
    
    if (bookings.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const booking = bookings[0];

    if (booking.status === 'cancelled') {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
    }

    // 2. Restore seats
    await connection.execute(
      'UPDATE events SET available_seats = available_seats + ? WHERE id = ?',
      [booking.quantity, booking.event_id]
    );

    // 3. Update status
    await connection.execute('UPDATE bookings SET status = "cancelled" WHERE id = ?', [id]);

    await connection.commit();

    // Fetch updated seats to emit
    const [updatedEvent] = await pool.execute('SELECT available_seats FROM events WHERE id = ?', [booking.event_id]);

    // 4. Emit Socket.IO
    const io = req.app.get('socketio');
    if (io) {
      io.emit('seat_update', { event_id: booking.event_id, available_seats: updatedEvent[0].available_seats });
    }

    res.status(200).json({ success: true, message: 'Booking cancelled' });
  } catch (error) {
    if (connection) await connection.rollback();
    next(error);
  } finally {
    if (connection) connection.release();
  }
};
