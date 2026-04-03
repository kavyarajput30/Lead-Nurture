require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const cron = require('node-cron');

const authRoutes = require('./routes/auth');
const leadsRoutes = require('./routes/leads');
const emailRoutes = require('./routes/email');
const messagingRoutes = require('./routes/messaging');
const automationRoutes = require('./routes/automation');
const apolloRoutes = require('./routes/apollo');
const aiRoutes = require('./routes/ai');

const { runDailyScoring } = require('./services/scoring');
const { runDMDetection } = require('./services/apollo');
const { runAutoQueue } = require('./services/automation');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

app.use('/auth', authRoutes);
app.use('/api/leads', leadsRoutes);
app.use('/api/email', emailRoutes);
app.use('/api/messaging', messagingRoutes);
app.use('/api/automation', automationRoutes);
app.use('/api/apollo', apolloRoutes);
app.use('/api/ai', aiRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// ── Cron jobs ──────────────────────────────────────────────────────────────
// Daily scoring at 06:00
cron.schedule('0 6 * * *', async () => {
  console.log('[CRON] Running daily lead scoring...');
  await runDailyScoring();
});

// DM detection at 06:05
cron.schedule('5 6 * * *', async () => {
  console.log('[CRON] Running decision maker detection...');
  await runDMDetection();
});

// Build follow-up queue at 08:00
cron.schedule('0 8 * * *', async () => {
  console.log('[CRON] Building follow-up queue...');
  await runAutoQueue();
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`LeadNurture server running on port ${PORT}`));
