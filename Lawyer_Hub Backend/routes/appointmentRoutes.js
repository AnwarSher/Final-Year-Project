const express = require('express');
const router = express.Router();
const { bookAppointment, getAppointments, getLawyerAppointments } = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/book', protect, bookAppointment);
router.get('/lawyer', protect, getLawyerAppointments);
router.get('/', protect, getAppointments);

module.exports = router;
