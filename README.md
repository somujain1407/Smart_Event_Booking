# Smart Event Booking System

![EventFlow](https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=2000)

A complete production-ready event booking platform built with the MERN stack (React, Node.js, Express) using MySQL as the database and Socket.IO for real-time seat availability updates. It is fully responsive, incredibly fast, and features a dark premium UI with Framer Motion animations.

## Tech Stack
- **Frontend**: React 18, Tailwind CSS, Framer Motion, Socket.IO Client, Axios
- **Backend**: Node.js, Express.js, Socket.IO
- **Database**: MySQL 8+

## Prerequisites
- **Node.js**: v18 or higher
- **MySQL**: v8 or higher
- **Google Maps API Key** (optional but recommended for full experience)

---

## Setup Instructions

### 1. Database Setup
1. Open MySQL Workbench or your preferred MySQL terminal.
2. Run the provided database schema and seed file:
   ```bash
   mysql -u root -p < event_booking.sql
   ```
   *(This creates the `event_booking_db` database, tables, and inserts 6 sample events.)*

### 2. Backend Setup
1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Configure environment variables in `server/.env`:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=event_booking_db
   ADMIN_KEY=admin123
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The server will run on `http://localhost:5000`*

### 3. Frontend Setup
1. Navigate to the client folder:
   ```bash
   cd client
   ```
2. Configure environment variables in `client/.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   VITE_GOOGLE_MAPS_KEY=your_google_maps_api_key_here
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the React development frontend:
   ```bash
   npm run dev
   ```
   *The client will run on `http://localhost:5173`*

---

## API Endpoints

### Events (`/api/events`)
- `GET /api/events` - Get all events (Accepts `search`, `location`, `date` query params)
- `GET /api/events/:id` - Get a single event by ID
- `POST /api/events` - Create a new event (Admin Only)
- `PUT /api/events/:id` - Update an event (Admin Only)
- `DELETE /api/events/:id` - Delete an event (Admin Only)

### Bookings (`/api/bookings`)
- `POST /api/bookings` - Create a new booking (Public, supports real-time socket emit)
- `GET /api/bookings` - Get all bookings (Admin Only)
- `GET /api/bookings/:id` - Get a single booking (Admin Only)
- `DELETE /api/bookings/:id` - Cancel a booking and restore seats (Admin Only)

*Note: All Admin routes require the `x-admin-key` header matching the `ADMIN_KEY` environment variable in the backend.*

---

## Key Features
- **Real-time Synchronization**: Powered by Socket.io, see seats fill up locally in real-time across multiple clients.
- **Seat Availability Tracking**: Events prevent booking over their maximum allowed limit via Transaction safe MySQL queries.
- **Admin Dashboard**: Full internal management of events and bookings, export tools, and statistics overview.
- **Generates Virtual QR Tickets**: Downloads ticket as PNG upon a confirmed purchase.
- **Interactive Map**: Google Maps integrated into event details so attendees know exactly where they're going.
- **Performance Focused UI**: Debounced filters, responsive designs across mobile, tablet, and desktop, combined with buttery-smooth Framer CSS transition logic.

## Screenshots
Run the application and navigate to:
1. **Landing Page**: `/`
2. **Explore Events**: `/events`
3. **Event Details**: `/events/:id`
4. **Booking Success**: `/booking-success`
5. **Admin Dashboard**: `/admin`
