// ===========================
//  FLYAWAY - admin-routes.js
//  Add these routes to server.js
//  (paste at the bottom before app.listen)
// ===========================

// ===========================
//  ADMIN LOGIN
// ===========================
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;

  // Check admin credentials from DB
  db.query('SELECT * FROM admins WHERE username = ?', [username], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    if (results.length === 0) return res.status(401).json({ message: 'Invalid credentials' });

    const admin = results[0];
    const match = bcrypt.compareSync(password, admin.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: admin.id, role: 'admin' }, SECRET, { expiresIn: '1d' });
    res.json({ message: 'Admin login successful', token });
  });
});

// Admin auth middleware
function verifyAdmin(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'No token' });
  jwt.verify(token, SECRET, (err, decoded) => {
    if (err || decoded.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
    req.adminId = decoded.id;
    next();
  });
}

// ===========================
//  ADMIN - GET ALL USERS
// ===========================
app.get('/api/admin/users', verifyAdmin, (req, res) => {
  db.query(
    `SELECT u.id, u.name, u.email, u.phone, u.status, u.created_at,
     COUNT(b.id) AS total_bookings
     FROM users u
     LEFT JOIN bookings b ON b.user_id = u.id
     GROUP BY u.id
     ORDER BY u.created_at DESC`,
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Error fetching users' });
      res.json(results);
    }
  );
});

// ===========================
//  ADMIN - BLOCK/UNBLOCK USER
// ===========================
app.put('/api/admin/users/:id/block', verifyAdmin, (req, res) => {
  const { status } = req.body; // 'active' or 'blocked'
  db.query('UPDATE users SET status = ? WHERE id = ?', [status, req.params.id], (err) => {
    if (err) return res.status(500).json({ message: 'Update failed' });
    res.json({ message: `User ${status} successfully` });
  });
});

// ===========================
//  ADMIN - GET ALL BOOKINGS
// ===========================
app.get('/api/admin/bookings', verifyAdmin, (req, res) => {
  db.query(
    `SELECT b.*, u.name AS passenger_name, u.email,
     f.airline, f.flight_code, f.from_city, f.to_city, f.flight_date
     FROM bookings b
     JOIN users u ON b.user_id = u.id
     JOIN flights f ON b.flight_id = f.id
     ORDER BY b.created_at DESC`,
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Error fetching bookings' });
      res.json(results);
    }
  );
});

// ===========================
//  ADMIN - ADD FLIGHT
// ===========================
app.post('/api/admin/flights', verifyAdmin, (req, res) => {
  const { airline, flight_code, from_city, to_city, departure_time, arrival_time, flight_date, duration, stops, price, available_seats } = req.body;
  db.query(
    `INSERT INTO flights (airline, flight_code, from_city, to_city, departure_time, arrival_time, flight_date, duration, stops, price, available_seats)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [airline, flight_code, from_city, to_city, departure_time, arrival_time, flight_date, duration, stops, price, available_seats],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Could not add flight' });
      res.status(201).json({ message: 'Flight added successfully', id: result.insertId });
    }
  );
});

// ===========================
//  ADMIN - UPDATE FLIGHT
// ===========================
app.put('/api/admin/flights/:id', verifyAdmin, (req, res) => {
  const { airline, flight_code, from_city, to_city, departure_time, arrival_time, flight_date, duration, stops, price, available_seats } = req.body;
  db.query(
    `UPDATE flights SET airline=?, flight_code=?, from_city=?, to_city=?, departure_time=?, arrival_time=?, flight_date=?, duration=?, stops=?, price=?, available_seats=?
     WHERE id=?`,
    [airline, flight_code, from_city, to_city, departure_time, arrival_time, flight_date, duration, stops, price, available_seats, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Update failed' });
      res.json({ message: 'Flight updated successfully' });
    }
  );
});

// ===========================
//  ADMIN - DELETE FLIGHT
// ===========================
app.delete('/api/admin/flights/:id', verifyAdmin, (req, res) => {
  db.query('DELETE FROM flights WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ message: 'Delete failed' });
    res.json({ message: 'Flight deleted successfully' });
  });
});

// ===========================
//  ADMIN - DASHBOARD STATS
// ===========================
app.get('/api/admin/stats', verifyAdmin, (req, res) => {
  const stats = {};

  db.query('SELECT COUNT(*) AS total FROM bookings',  (e, r) => { stats.totalBookings = r[0].total;
  db.query('SELECT COUNT(*) AS total FROM users',     (e, r) => { stats.totalUsers    = r[0].total;
  db.query('SELECT COUNT(*) AS total FROM flights',   (e, r) => { stats.totalFlights  = r[0].total;
  db.query('SELECT SUM(total_price) AS total FROM bookings WHERE status != "cancelled"', (e, r) => {
    stats.totalRevenue = r[0].total || 0;
    res.json(stats);
  }); }); }); });
});

/*
===========================================
  ADD THIS TO YOUR database.sql:
===========================================

CREATE TABLE IF NOT EXISTS admins (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  username   VARCHAR(50)  NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- Add column to users table for block feature
ALTER TABLE users ADD COLUMN status ENUM('active','blocked') DEFAULT 'active';

-- Default admin (password: admin123)
INSERT INTO admins (username, password) VALUES
('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh');

===========================================
*/
