const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ['client', 'lawyer', 'admin'], default: 'client' },
  status:   { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
  phone:    { type: String },
  city:     { type: String },
  country:  { type: String },
  bio:      { type: String },

  // ── Lawyer-specific optional fields ──────────────────────────────────────
  // These are populated when role === 'lawyer' and saved alongside the Lawyer doc
  area:     { type: String },   // practice area
  exp:      { type: Number },   // years of experience
  fee:      { type: Number },   // consultation fee (PKR)
  photo:    { type: String },   // profile photo URL
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
