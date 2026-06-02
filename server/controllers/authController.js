const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { pool } = require('../config/db');
require('dotenv').config();

// ── Register ──────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { username, password, email } = req.body;

    // Validation
    if (!username || !username.trim())
      return res.status(400).json({ success: false, message: 'Username is required.' });
    if (!password)
      return res.status(400).json({ success: false, message: 'Password is required.' });
    if (username.trim().length < 3)
      return res.status(400).json({ success: false, message: 'Username must be at least 3 characters long.' });
    if (username.trim().length > 50)
      return res.status(400).json({ success: false, message: 'Username must be under 50 characters.' });
    if (password.length < 6)
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    if (!/^[a-zA-Z0-9_-]+$/.test(username.trim()))
      return res.status(400).json({ success: false, message: 'Username can only contain letters, numbers, underscores and hyphens.' });

    // Check duplicate username
    const [existing] = await pool.query('SELECT id FROM users WHERE username = ?', [username.trim()]);
    if (existing.length > 0)
      return res.status(409).json({ success: false, message: `Username "${username.trim()}" is already taken. Please choose a different one.` });

    // Check duplicate email
    if (email && email.trim()) {
      const [existingEmail] = await pool.query('SELECT id FROM users WHERE email = ?', [email.trim()]);
      if (existingEmail.length > 0)
        return res.status(409).json({ success: false, message: 'This email address is already registered.' });
    }

    // Hash & insert
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (username, password, email) VALUES (?, ?, ?)',
      [username.trim(), hashedPassword, email && email.trim() ? email.trim() : null]
    );

    const token = jwt.sign(
      { id: result.insertId, username: username.trim() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to AgriTech Agents.',
      token,
      user: {
        id:       result.insertId,
        username: username.trim(),
        email:    email && email.trim() ? email.trim() : null,
      },
    });

  } catch (err) {
    console.error('\n=== REGISTER ERROR ===');
    console.error('Code   :', err.code);
    console.error('Message:', err.message);
    console.error('SQL    :', err.sql || 'N/A');
    console.error('======================\n');

    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ success: false, message: 'Username or email is already registered.' });

    if (err.code === 'ER_NO_SUCH_TABLE')
      return res.status(500).json({ success: false, message: 'Database table not found. Please run database.sql to set up the database.' });

    if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR')
      return res.status(500).json({ success: false, message: 'Cannot connect to the database. Check that MySQL is running and DB_PASSWORD is correct in server/.env.' });

    return res.status(500).json({
      success: false,
      message: `Registration failed: ${err.message || 'Unknown server error'}. Check the server console for details.`,
    });
  }
};

// ── Login ─────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !username.trim())
      return res.status(400).json({ success: false, message: 'Username is required.' });
    if (!password)
      return res.status(400).json({ success: false, message: 'Password is required.' });

    const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username.trim()]);
    if (users.length === 0)
      return res.status(401).json({ success: false, message: `No account found with username "${username.trim()}". Please check your username or register.` });

    const user    = users[0];
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid)
      return res.status(401).json({ success: false, message: 'Incorrect password. Please try again.' });

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: { id: user.id, username: user.username, email: user.email },
    });

  } catch (err) {
    console.error('\n=== LOGIN ERROR ===');
    console.error('Code   :', err.code);
    console.error('Message:', err.message);
    console.error('===================\n');

    if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR')
      return res.status(500).json({ success: false, message: 'Cannot connect to the database. Check that MySQL is running.' });

    return res.status(500).json({
      success: false,
      message: `Login failed: ${err.message || 'Unknown server error'}`,
    });
  }
};

// ── Get Profile ───────────────────────────────────────────────
const getProfile = async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (users.length === 0)
      return res.status(404).json({ success: false, message: 'User not found.' });
    return res.json({ success: true, user: users[0] });
  } catch (err) {
    console.error('getProfile error:', err.message);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { register, login, getProfile };
