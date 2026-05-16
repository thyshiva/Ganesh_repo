const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const router = express.Router();

// Hardcoded users — change passwords before deploying
// To generate a new hash: require('bcryptjs').hashSync('yourpassword', 10)
const USERS = [
  {
    id: 1,
    username: 'admin',
    // password: admin123
    passwordHash: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    name: 'Admin User',
    role: 'admin',
    avatar: 'AU',
  },
  {
    id: 2,
    username: 'leadership',
    // password: lead123
    passwordHash: '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    name: 'Leadership Team',
    role: 'viewer',
    avatar: 'LT',
  },
  {
    id: 3,
    username: 'pm',
    // password: pm123
    passwordHash: '$2a$10$TLdqvHkNPNAiB6/OI4r4geL.YMsj0X2K6y1Y4GGQoN7bWKjKpVjF2',
    name: 'Project Manager',
    role: 'viewer',
    avatar: 'PM',
  },
];

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const user = USERS.find(u => u.username === username.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  const validPassword = await bcrypt.compare(password, user.passwordHash);
  if (!validPassword) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, name: user.name, role: user.role, avatar: user.avatar },
    process.env.JWT_SECRET || 'dev_secret',
    { expiresIn: '8h' }
  );

  res.json({
    token,
    user: { id: user.id, username: user.username, name: user.name, role: user.role, avatar: user.avatar },
  });
});

// POST /api/auth/logout (client just drops the token, but we acknowledge)
router.post('/logout', (req, res) => {
  res.json({ message: 'Logged out successfully.' });
});

// GET /api/auth/me — verify token and return user info
router.get('/me', require('../middleware/auth'), (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
