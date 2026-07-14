const express = require('express');
const router  = express.Router();

const {
  getLawyers,
  getLawyerById,
  addLawyer,
  updateLawyer,
  deleteLawyer,
  getMyLawyerProfile,
  updateMyLawyerProfile,
} = require('../controllers/lawyerController');

const { protect }   = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

// ── Lawyer self-management (must come before /:id) ────────────────────────────
router.get('/me',  protect, getMyLawyerProfile);
router.put('/me',  protect, updateMyLawyerProfile);

// ── Public routes ─────────────────────────────────────────────────────────────
router.get('/',    getLawyers);
router.get('/:id', getLawyerById);

// ── Admin-only routes ─────────────────────────────────────────────────────────
router.post('/',    protect, adminOnly, addLawyer);
router.put('/:id',  protect, adminOnly, updateLawyer);
router.delete('/:id', protect, adminOnly, deleteLawyer);

module.exports = router;
