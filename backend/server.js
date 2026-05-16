require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const sprintRoutes = require('./routes/sprints');
const reportRoutes = require('./routes/report');
const verifyToken = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Public routes
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/sprints', verifyToken, sprintRoutes);
app.use('/api/report', verifyToken, reportRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.listen(PORT, () => {
  console.log(`\n🚀 Sprint Dashboard API running on http://localhost:${PORT}`);
  console.log(`📁 Sprint data directory: ${path.join(__dirname, 'data/sprints')}\n`);
});
