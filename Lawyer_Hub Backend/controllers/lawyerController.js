const Lawyer = require('../models/Lawyer');

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Format current month/year, e.g. "May 2026" */
const joinedLabel = () =>
  new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' });

// ── Controllers ───────────────────────────────────────────────────────────────

/**
 * GET /api/lawyers
 * Public — returns all verified lawyers (and pending ones for admin view when
 * ?all=true is passed with a valid admin token; otherwise only verified).
 */
const getLawyers = async (req, res) => {
  try {
    const filter =
      req.query.all === 'true' ? {} : { status: 'verified' };

    const lawyers = await Lawyer.find(filter).sort({ createdAt: -1 });
    res.json(lawyers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET /api/lawyers/:id
 * Public — single lawyer profile.
 */
const getLawyerById = async (req, res) => {
  try {
    const lawyer = await Lawyer.findById(req.params.id);
    if (!lawyer) return res.status(404).json({ message: 'Lawyer not found' });
    res.json(lawyer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * POST /api/lawyers
 * Admin only — manually add a lawyer (without them registering).
 */
const addLawyer = async (req, res) => {
  try {
    const { name, email, phone, city, area, exp, fee, bio, photo, status } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }

    // Check for duplicate email
    const exists = await Lawyer.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'A lawyer with that email already exists.' });
    }

    const lawyer = await Lawyer.create({
      name,
      email: email.toLowerCase(),
      phone:  phone  || '',
      photo:  photo  || '',
      city:   city   || '',
      area:   area   || '',
      exp:    exp    ? Number(exp)  : 0,
      fee:    fee    ? Number(fee)  : 0,
      bio:    bio    || '',
      status: status || 'verified',
      joined: joinedLabel(),
    });

    res.status(201).json(lawyer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * PUT /api/lawyers/:id
 * Admin only — update any lawyer field.
 */
const updateLawyer = async (req, res) => {
  try {
    const lawyer = await Lawyer.findById(req.params.id);
    if (!lawyer) return res.status(404).json({ message: 'Lawyer not found' });

    const allowed = ['name','email','phone','photo','city','area','exp','fee','bio','status','rating','cases'];
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) {
        lawyer[key] = ['exp','fee','rating','cases'].includes(key)
          ? Number(req.body[key])
          : req.body[key];
      }
    });

    const updated = await lawyer.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * DELETE /api/lawyers/:id
 * Admin only — permanently remove a lawyer profile.
 */
const deleteLawyer = async (req, res) => {
  try {
    const lawyer = await Lawyer.findById(req.params.id);
    if (!lawyer) return res.status(404).json({ message: 'Lawyer not found' });

    await lawyer.deleteOne();
    res.json({ message: 'Lawyer removed successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET /api/lawyers/me
 * Lawyer only — returns the Lawyer profile linked to the authenticated user.
 */
const getMyLawyerProfile = async (req, res) => {
  try {
    const lawyer = await Lawyer.findOne({ userId: req.user._id });
    if (!lawyer) return res.status(404).json({ message: 'Lawyer profile not found' });
    res.json(lawyer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * PUT /api/lawyers/me
 * Lawyer only — update own professional profile fields.
 * Status, rating, cases are NOT updatable by the lawyer themselves.
 */
const updateMyLawyerProfile = async (req, res) => {
  try {
    const lawyer = await Lawyer.findOne({ userId: req.user._id });
    if (!lawyer) return res.status(404).json({ message: 'Lawyer profile not found' });

    // Only allow these fields to be self-updated (no status/rating/cases manipulation)
    const allowed = ['name', 'phone', 'photo', 'city', 'area', 'exp', 'fee', 'bio'];
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) {
        lawyer[key] = ['exp', 'fee'].includes(key)
          ? Number(req.body[key])
          : req.body[key];
      }
    });

    const updated = await lawyer.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getLawyers, getLawyerById, addLawyer, updateLawyer, deleteLawyer, getMyLawyerProfile, updateMyLawyerProfile };
