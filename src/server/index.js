import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Database } from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const JWT_SECRET = 'your-super-secret-jwt-key-change-in-production';

// Database setup
const db = new Database(path.join(__dirname, 'database.sqlite'));

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database tables
db.serialize(() => {
  // Create auth_user table
  db.run(`
    CREATE TABLE IF NOT EXISTS auth_user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create teachers table
  db.run(`
    CREATE TABLE IF NOT EXISTS teachers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      university_name TEXT,
      gender TEXT,
      year_joined INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES auth_user (id) ON DELETE CASCADE
    )
  `);
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = decoded;
    next();
  });
};

// Routes

// Register endpoint - creates both auth_user and teacher records
app.post('/api/auth/register', async (req, res) => {
  const { email, password, first_name, last_name, university_name, gender, year_joined } = req.body;

  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert into auth_user table
    db.run(
      'INSERT INTO auth_user (email, first_name, last_name, password) VALUES (?, ?, ?, ?)',
      [email, first_name, last_name, hashedPassword],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Email already registered' });
          }
          return res.status(500).json({ error: 'Database error' });
        }

        const userId = this.lastID;

        // Insert into teachers table
        db.run(
          'INSERT INTO teachers (user_id, university_name, gender, year_joined) VALUES (?, ?, ?, ?)',
          [userId, university_name || null, gender || null, year_joined || null],
          function(teacherErr) {
            if (teacherErr) {
              return res.status(500).json({ error: 'Failed to create teacher profile' });
            }

            // Generate JWT token
            const token = jwt.sign(
              { id: userId, email, first_name, last_name },
              JWT_SECRET,
              { expiresIn: '24h' }
            );

            res.status(201).json({
              message: 'User registered successfully',
              token,
              user: { id: userId, email, first_name, last_name }
            });
          }
        );
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Login endpoint
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  db.get(
    'SELECT * FROM auth_user WHERE email = ?',
    [email],
    async (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      try {
        const isValidPassword = await bcrypt.compare(password, user.password);
        
        if (!isValidPassword) {
          return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
          { id: user.id, email: user.email, first_name: user.first_name, last_name: user.last_name },
          JWT_SECRET,
          { expiresIn: '24h' }
        );

        res.json({
          message: 'Login successful',
          token,
          user: {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name
          }
        });
      } catch (error) {
        res.status(500).json({ error: 'Server error' });
      }
    }
  );
});

// Get all users (protected)
app.get('/api/users', authenticateToken, (req, res) => {
  db.all(
    'SELECT id, email, first_name, last_name, created_at FROM auth_user ORDER BY created_at DESC',
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Get all teachers with user data (protected)
app.get('/api/teachers', authenticateToken, (req, res) => {
  db.all(`
    SELECT 
      t.*,
      au.email,
      au.first_name,
      au.last_name
    FROM teachers t
    INNER JOIN auth_user au ON t.user_id = au.id
    ORDER BY t.created_at DESC
  `, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    const teachers = rows.map(row => ({
      id: row.id,
      user_id: row.user_id,
      university_name: row.university_name,
      gender: row.gender,
      year_joined: row.year_joined,
      created_at: row.created_at,
      auth_user: {
        id: row.user_id,
        email: row.email,
        first_name: row.first_name,
        last_name: row.last_name
      }
    }));

    res.json(teachers);
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});