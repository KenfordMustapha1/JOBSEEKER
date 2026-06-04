require('dotenv').config();

if (
  process.platform === 'win32' &&
  !process.execArgv.some((a) => a.includes('use-system-ca'))
) {
  console.warn(
    'MongoDB Atlas on Windows: stop the server and run "npm run dev" (uses system CA store for TLS).'
  );
}
const express = require('express');
const cors = require('cors');
const { connectDatabase } = require('./config/database');
const { ensureAdmin } = require('./utils/ensureAdmin');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const registrationRoutes = require('./routes/registrations');
const adminRegistrationRoutes = require('./routes/adminRegistrations');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Government Portal API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/admin/registrations', adminRegistrationRoutes);

connectDatabase()
  .then(() => ensureAdmin())
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
