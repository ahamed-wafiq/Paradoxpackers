-- Paradox Packers and Movers — MySQL Schema
-- Compatible with MySQL 5.7+, MySQL 8.0+, and MariaDB 10.3+ (cPanel shared hosting)

CREATE TABLE IF NOT EXISTS bookings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  booking_id VARCHAR(32) NOT NULL,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255) NOT NULL DEFAULT '',
  pickup_location VARCHAR(200) NOT NULL,
  drop_location VARCHAR(200) NOT NULL,
  property_type ENUM('1 RK', '1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Office', 'Other') NOT NULL,
  moving_date DATE NOT NULL,
  services TEXT NOT NULL,
  message TEXT NOT NULL,
  status ENUM('pending', 'contacted', 'quoted', 'confirmed', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_bookings_booking_id (booking_id),
  KEY idx_bookings_phone (phone),
  KEY idx_bookings_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contacts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_contacts_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
