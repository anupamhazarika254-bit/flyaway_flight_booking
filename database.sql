-- ===========================
--  FLYAWAY DATABASE SCHEMA
--  Run this in phpMyAdmin
--  Diploma 4th Sem Project
-- ===========================

-- Step 1: Create database
CREATE DATABASE IF NOT EXISTS flyaway_db;
USE flyaway_db;

-- ===========================
--  TABLE: users
-- ===========================
CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100)  NOT NULL,
  email      VARCHAR(100)  NOT NULL UNIQUE,
  phone      VARCHAR(15)   NOT NULL,
  password   VARCHAR(255)  NOT NULL,
  created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- ===========================
--  TABLE: flights
-- ===========================
CREATE TABLE IF NOT EXISTS flights (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  airline          VARCHAR(100) NOT NULL,
  flight_code      VARCHAR(20)  NOT NULL,
  from_city        VARCHAR(100) NOT NULL,
  to_city          VARCHAR(100) NOT NULL,
  departure_time   TIME         NOT NULL,
  arrival_time     TIME         NOT NULL,
  flight_date      DATE         NOT NULL,
  duration         VARCHAR(30)  NOT NULL,
  stops            VARCHAR(30)  DEFAULT 'Non-stop',
  price            DECIMAL(10,2) NOT NULL,
  available_seats  INT          DEFAULT 60,
  created_at       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ===========================
--  TABLE: bookings
-- ===========================
CREATE TABLE IF NOT EXISTS bookings (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  booking_id       VARCHAR(20)  NOT NULL UNIQUE,
  user_id          INT          NOT NULL,
  flight_id        INT          NOT NULL,
  passenger_name   VARCHAR(100) NOT NULL,
  email            VARCHAR(100) NOT NULL,
  phone            VARCHAR(15)  NOT NULL,
  dob              DATE,
  passport_no      VARCHAR(50),
  meal_preference  VARCHAR(50)  DEFAULT 'No Preference',
  payment_method   VARCHAR(50)  DEFAULT 'card',
  seat_class       VARCHAR(30)  DEFAULT 'Economy',
  total_price      DECIMAL(10,2) NOT NULL,
  status           ENUM('confirmed','cancelled','completed') DEFAULT 'confirmed',
  created_at       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)   REFERENCES users(id),
  FOREIGN KEY (flight_id) REFERENCES flights(id)
);

-- ===========================
--  SAMPLE FLIGHT DATA
-- ===========================
INSERT INTO flights (airline, flight_code, from_city, to_city, departure_time, arrival_time, flight_date, duration, stops, price, available_seats) VALUES
('IndiGo',    '6E-205', 'Delhi',     'Mumbai',    '06:00:00', '08:15:00', '2024-07-10', '2h 15m', 'Non-stop', 3500.00, 60),
('Air India', 'AI-401', 'Delhi',     'Mumbai',    '09:30:00', '12:00:00', '2024-07-10', '2h 30m', 'Non-stop', 4800.00, 45),
('SpiceJet',  'SG-101', 'Mumbai',    'Bangalore', '13:00:00', '15:40:00', '2024-07-10', '2h 40m', 'Non-stop', 3100.00, 30),
('Vistara',   'UK-801', 'Bangalore', 'Delhi',     '17:15:00', '19:30:00', '2024-07-11', '2h 15m', 'Non-stop', 5200.00, 50),
('GoAir',     'G8-502', 'Delhi',     'Guwahati',  '20:45:00', '23:20:00', '2024-07-12', '2h 35m', '1 Stop',   2800.00, 20),
('IndiGo',    '6E-306', 'Guwahati',  'Kolkata',   '07:00:00', '08:20:00', '2024-07-13', '1h 20m', 'Non-stop', 2200.00, 55),
('Air India', 'AI-555', 'Chennai',   'Delhi',     '10:00:00', '13:00:00', '2024-07-14', '3h 00m', 'Non-stop', 4200.00, 40);

-- ===========================
--  SAMPLE USER (for testing)
--  Password: test1234
-- ===========================
INSERT INTO users (name, email, phone, password) VALUES
('Test User', 'test@flyaway.com', '9876543210', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh');
