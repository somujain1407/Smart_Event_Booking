const pool = require('../config/db');

// Create event (Admin)
exports.createEvent = async (req, res, next) => {
  try {
    const { title, description, location, date, total_seats, price, img } = req.body;
    
    // Set available_seats = total_seats
    const query = `
      INSERT INTO events (title, description, location, date, total_seats, available_seats, price, img)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await pool.execute(query, [
      title, description, location, date, total_seats, total_seats, price, img
    ]);

    const [newEvent] = await pool.execute('SELECT * FROM events WHERE id = ?', [result.insertId]);
    
    res.status(201).json({ success: true, event: newEvent[0] });
  } catch (error) {
    next(error);
  }
};

// Get all events (Public - Supports search, location, date filters)
exports.getEvents = async (req, res, next) => {
  try {
    const { search, location, date } = req.query;
    
    let query = 'SELECT * FROM events WHERE 1=1';
    let queryParams = [];

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      queryParams.push(`%${search}%`, `%${search}%`);
    }
    
    if (location) {
      query += ' AND location = ?';
      queryParams.push(location);
    }
    
    if (date) {
      query += ' AND DATE(date) >= ?';
      queryParams.push(date);
    }
    
    query += ' ORDER BY date ASC';

    const [events] = await pool.execute(query, queryParams);
    res.status(200).json({ success: true, events });
  } catch (error) {
    next(error);
  }
};

// Get single event by id (Public)
exports.getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [events] = await pool.execute('SELECT * FROM events WHERE id = ?', [id]);
    
    if (events.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    
    res.status(200).json({ success: true, event: events[0] });
  } catch (error) {
    next(error);
  }
};

// Update event (Admin)
exports.updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const fields = req.body;
    
    if (Object.keys(fields).length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    let query = 'UPDATE events SET ';
    const queryParams = [];
    
    const setClause = [];
    for (const [key, value] of Object.entries(fields)) {
      setClause.push(`${key} = ?`);
      queryParams.push(value);
    }
    
    query += setClause.join(', ') + ' WHERE id = ?';
    queryParams.push(id);

    const [result] = await pool.execute(query, queryParams);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const [updatedEvent] = await pool.execute('SELECT * FROM events WHERE id = ?', [id]);
    res.status(200).json({ success: true, event: updatedEvent[0] });
  } catch (error) {
    next(error);
  }
};

// Delete event (Admin)
exports.deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.execute('DELETE FROM events WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    
    res.status(200).json({ success: true, message: 'Event deleted' });
  } catch (error) {
    next(error);
  }
};
