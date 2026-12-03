const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');
const onboardingRoutes = require('./routes/onboardingRoutes');
const questionnaireRoutes = require('./routes/questionnaireRoutes');
const journalRoutes = require('./routes/journalRoutes');

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));

app.use('/api/auth', authRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/questionnaires', questionnaireRoutes);
app.use('/api/journals', journalRoutes);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'MINDLY backend is running' });
});

app.use((err, req, res, next) => {
  if (err.kind === 'ObjectId') {
    return res.status(400).json({ success: false, message: 'Invalid ID format.' });
  }
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

module.exports = app;
