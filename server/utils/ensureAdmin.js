const User = require('../models/User');

async function ensureAdmin() {
  const email = (process.env.SEED_ADMIN_EMAIL || 'admin@govportal.local').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345';
  const fullName = process.env.SEED_ADMIN_NAME || 'Portal Administrator';

  const existing = await User.findOne({ email });

  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
      console.log(`Admin ready: ${email} (role upgraded)`);
    }
    return { created: false, email };
  }

  await User.create({
    fullName,
    email,
    password,
    role: 'admin',
    department: 'IT Administration',
  });

  console.log(`Admin created: ${email}`);
  console.log(`Sign in password: ${password}`);
  return { created: true, email };
}

module.exports = { ensureAdmin };
