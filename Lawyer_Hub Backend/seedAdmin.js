/**
 * seedAdmin.js
 * Run once to create (or reset) the admin account.
 * Usage: node seedAdmin.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('./models/User');

const ADMIN_NAME  = 'Super Admin';
const ADMIN_EMAIL = 'admin@lawyershub.com';
const ADMIN_PASS  = 'Admin@123';

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅  MongoDB connected:', mongoose.connection.host);

    // Remove old admin if exists
    await User.deleteOne({ email: ADMIN_EMAIL });

    const salt     = await bcrypt.genSalt(10);
    const hashed   = await bcrypt.hash(ADMIN_PASS, salt);

    const admin = await User.create({
      name:     ADMIN_NAME,
      email:    ADMIN_EMAIL,
      password: hashed,
      role:     'admin',
      status:   'active',
      phone:    '+92 300 0000000',
      city:     'Islamabad',
    });

    console.log('\n🎉  Admin user created successfully!');
    console.log('─────────────────────────────────────');
    console.log('  Email   :', ADMIN_EMAIL);
    console.log('  Password:', ADMIN_PASS);
    console.log('  Role    :', admin.role);
    console.log('  ID      :', admin._id);
    console.log('─────────────────────────────────────');
    console.log('\nGo to http://localhost:3000/login and use these credentials.\n');
  } catch (err) {
    console.error('❌  Seed failed:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
