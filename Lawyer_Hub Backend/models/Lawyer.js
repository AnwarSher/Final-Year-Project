const mongoose = require('mongoose');

const LawyerSchema = new mongoose.Schema(
  {
    // Link to the User auth record (null when admin manually adds a lawyer)
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    // ── Core identity ──────────────────────────────────────────────────────
    name:   { type: String, required: true, trim: true },
    email:  { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone:  { type: String, default: '' },
    photo:  { type: String, default: '' },    // URL to profile photo

    // ── Professional details ───────────────────────────────────────────────
    city:   { type: String, default: '' },
    area:   { type: String, default: '' },    // practice area
    exp:    { type: Number, default: 0 },     // years of experience
    fee:    { type: Number, default: 0 },     // consultation fee (PKR)
    bio:    { type: String, default: '' },

    // ── Platform stats ─────────────────────────────────────────────────────
    rating: { type: Number, default: 0, min: 0, max: 5 },
    cases:  { type: Number, default: 0 },

    // ── Admin workflow ─────────────────────────────────────────────────────
    status: {
      type:    String,
      enum:    ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    joined: { type: String, default: '' }, // human-readable e.g. "Jun 2024"
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lawyer', LawyerSchema);
