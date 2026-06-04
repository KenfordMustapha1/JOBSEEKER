require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const { ensureAdmin } = require('../utils/ensureAdmin');

async function seed() {
  await connectDatabase();
  await ensureAdmin();
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
