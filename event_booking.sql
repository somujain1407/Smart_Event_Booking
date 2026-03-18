-- Create the database
CREATE DATABASE IF NOT EXISTS event_booking_db;
USE event_booking_db;

-- Table: events
CREATE TABLE IF NOT EXISTS events (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  location VARCHAR(255),
  date DATETIME,
  total_seats INT,
  available_seats INT,
  price DECIMAL(10,2),
  img VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: bookings
CREATE TABLE IF NOT EXISTS bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  event_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  mobile VARCHAR(20) NOT NULL,
  quantity INT NOT NULL,
  total_amount DECIMAL(10,2),
  booking_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  status ENUM('confirmed','cancelled') DEFAULT 'confirmed',
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- Insert Sample Events
INSERT INTO events (title, description, location, date, total_seats, available_seats, price, img) VALUES
('Tech Innovation Summit 2026', 'Join industry leaders to discuss the biggest trends in AI, Web3, and Cloud computing. A 3-day premium tech conference featuring hands-on workshops and keynote sessions.', 'San Francisco, CA', '2026-06-15 09:00:00', 500, 500, 25000.00, 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80'),
('Global Music Festival', 'The biggest open-air music festival of the year! Experience live performances from top artists around the world. Food trucks, merchandise tents, and VIP lounges available.', 'Miami, FL', '2026-07-20 16:00:00', 10000, 9950, 4500.00, 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&q=80'),
('React Developer Masterclass', 'A 2-day intensive deep dive into React 19, Server Components, and Framer Motion. Perfect for mid-level developers looking to level up their frontend skills natively and beautifully.', 'New York, NY', '2026-05-10 10:00:00', 100, 100, 15000.00, 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80'),
('Design Leadership Workshop', 'Learn how to build, scale, and manage elite UI/UX design teams from former Apple and Google design executives. Lunch and interactive sessions included.', 'London, UK', '2026-08-05 09:30:00', 50, 45, 30000.00, 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&q=80'),
('Digital Marketing Expo', 'Discover the future of social media, SEO, and content marketing. Connect with over 200 exhibitors and network with industry professionals to elevate your ultimate reach.', 'Dubai, UAE', '2026-09-12 11:00:00', 2000, 2000, 8000.00, 'https://images.unsplash.com/photo-1556761175-5973e8f4ab98?w=800&q=80'),
('Startup Pitch Night', 'Watch early-stage startups pitch their bold ideas to top VCs and angel investors. A great opportunity to network, learn, and discover the next tech unicorns.', 'Austin, TX', '2026-04-25 18:30:00', 300, 280, 2000.00, 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80');
