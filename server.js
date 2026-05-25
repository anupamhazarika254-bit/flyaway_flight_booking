// ===========================
//  FLYAWAY - FULL WORKING SERVER
// ===========================

const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;
const SECRET = 'flyaway_secret_key_2024';

// ===========================
// MIDDLEWARE
// ===========================
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// ===========================
// DATABASE CONNECTION
// ===========================

// 🔴 CHANGE PASSWORD BASED ON YOUR SYSTEM
// XAMPP → '' (empty)
// MySQL Installer → '1234' (if you set)

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '1234',   // ✅ MOST IMPORTANT LINE
  database: 'flyaway_db'
});

db.connect((err) => {
  if (err) {
    console.log('❌ Database connection failed:', err.message);
  } else {
    console.log('✅ Connected to MySQL database!');
  }
});

// ===========================
// AUTH MIDDLEWARE
// ===========================
function verifyToken(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'No token' });

  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.userId = decoded.id;
    next();
  });
}

// ===========================
// TEST ROUTE
// ===========================
app.get('/', (req, res) => {
  res.send('FlyAway Backend is Running ✈');
});

// ===========================
// REGISTER
// ===========================
app.post('/api/register', (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!name || !email || !phone || !password) {
    return res.status(400).json({ message: 'All fields required' });
  }

  db.query('SELECT * FROM users WHERE email=?', [email], (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });

    if (result.length > 0) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const hashed = bcrypt.hashSync(password, 10);

    db.query(
      'INSERT INTO users (name,email,phone,password) VALUES (?,?,?,?)',
      [name, email, phone, hashed],
      (err) => {
        if (err) return res.status(500).json({ message: 'Registration failed' });
        res.json({ message: 'Registration successful' });
      }
    );
  });
});

// ===========================
// LOGIN
// ===========================
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  db.query('SELECT * FROM users WHERE email=?', [email], (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });

    if (result.length === 0) {
      return res.status(401).json({ message: 'User not found' });
    }

    const user = result[0];
    const match = bcrypt.compareSync(password, user.password);

    if (!match) {
      return res.status(401).json({ message: 'Wrong password' });
    }

    const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  });
});

// ===========================
// GET FLIGHTS
// ===========================
app.get('/api/flights', (req, res) => {
  db.query('SELECT * FROM flights', (err, result) => {
    if (err) return res.status(500).json({ message: 'Error fetching flights' });
    res.json(result);
  });
});

// ===========================
// BOOK FLIGHT
// ===========================
app.post('/api/bookings', verifyToken, (req, res) => {
  const { flight_id, passenger_name } = req.body;
  const user_id = req.userId;

  if (!flight_id || !passenger_name) {
    return res.status(400).json({ message: 'Missing fields' });
  }

  const booking_id = 'FA' + Date.now();

  db.query(
    'INSERT INTO bookings (booking_id,user_id,flight_id,passenger_name,status) VALUES (?,?,?,?, "confirmed")',
    [booking_id, user_id, flight_id, passenger_name],
    (err) => {
      if (err) return res.status(500).json({ message: 'Booking failed' });

      res.json({
        message: 'Booking successful',
        booking_id
      });
    }
  );
});

// ===========================
// MY BOOKINGS
// ===========================
app.get('/api/mybookings', verifyToken, (req, res) => {
  db.query(
    'SELECT * FROM bookings WHERE user_id=?',
    [req.userId],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Error' });
      res.json(result);
    }
  );
});

// ===========================
// CANCEL BOOKING
// ===========================
app.put('/api/cancel/:id', verifyToken, (req, res) => {
  db.query(
    'UPDATE bookings SET status="cancelled" WHERE booking_id=?',
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Cancel failed' });
      res.json({ message: 'Cancelled successfully' });
    }
  );
});

// ===========================
// START SERVER
// ===========================
app.listen(PORT, () => {
  console.log(`✈ Server running at http://localhost:${PORT}`);
});