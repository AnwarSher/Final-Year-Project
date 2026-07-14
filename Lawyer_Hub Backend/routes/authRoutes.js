const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  updateUserProfile,
  getUsers,
  createUserByAdmin,
  updateUserByAdmin,
  deleteUserByAdmin,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateUserProfile);
router.get('/users', protect, adminOnly, getUsers);
router.post('/users', protect, adminOnly, createUserByAdmin);
router.put('/users/:id', protect, adminOnly, updateUserByAdmin);
router.delete('/users/:id', protect, adminOnly, deleteUserByAdmin);

module.exports = router;
