const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Lawyer = require('../models/Lawyer');
const { sendEmail } = require('../utils/emailService');

const bookAppointment = async (req, res) => {
  try {
    const { lawyerId, lawyerName, lawyerEmail, date, time, notes } = req.body;
    
    // Create appointment
    const appointment = await Appointment.create({
      client: req.user._id,
      lawyerId,
      lawyerName,
      lawyerEmail,
      date,
      time,
      notes
    });

    const client = await User.findById(req.user._id);

    if (lawyerEmail) {
      // Send email to lawyer
      const emailSubject = `New Appointment Request from ${client.name}`;
      const emailText = `Hello ${lawyerName},\n\nYou have a new appointment request from ${client.name} on ${date} at ${time}.\n\nNotes from client: ${notes}\n\nPlease reach out to confirm this booking.`;
      
      try {
         await sendEmail({
           to: lawyerEmail,
           subject: emailSubject,
           text: emailText
         });
      } catch (err) {
         console.error('Failed to send email during booking', err);
      }
    }

    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ client: req.user._id })
      .populate('client', 'name email phone');
      
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLawyerAppointments = async (req, res) => {
  try {
    const lawyer = await Lawyer.findOne({ userId: req.user._id });
    if (!lawyer) {
      return res.status(404).json({ message: 'Lawyer profile not found' });
    }

    const appointments = await Appointment.find({ lawyerId: String(lawyer._id) })
      .populate('client', 'name email phone')
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { bookAppointment, getAppointments, getLawyerAppointments };
