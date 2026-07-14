const User   = require('../models/User');
const Lawyer = require('../models/Lawyer');
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');

// ── Token helper ─────────────────────────────────────────────────────────────

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

/** Format current month/year, e.g. "May 2026" */
const joinedLabel = () =>
  new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' });

// ── Register ──────────────────────────────────────────────────────────────────

const registerUser = async (req, res) => {
  try {
    const {
      name, email, password, role,
      phone, city,
      // Lawyer-only extras
      area, exp, fee, bio, photo,
    } = req.body;

    // Duplicate check
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    // Hash password
    const salt           = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role:    role  || 'client',
      phone:   phone || '',
      city:    city  || '',
      area:    area  || '',
      exp:     exp   ? Number(exp)  : undefined,
      fee:     fee   ? Number(fee)  : undefined,
      bio:     bio   || '',
      photo:   photo || '',
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid user data' });
    }

    // ── Auto-create Lawyer profile when role is 'lawyer' ─────────────────
    if (role === 'lawyer') {
      // Avoid duplicate lawyer docs (safe re-run)
      const lawyerExists = await Lawyer.findOne({ email: email.toLowerCase() });
      if (!lawyerExists) {
        await Lawyer.create({
          userId: user._id,
          name,
          email:  email.toLowerCase(),
          phone:  phone  || '',
          photo:  photo  || '',
          city:   city   || '',
          area:   area   || '',
          exp:    exp    ? Number(exp)  : 0,
          fee:    fee    ? Number(fee)  : 0,
          bio:    bio    || '',
          status: 'pending',   // pending admin approval
          joined: joinedLabel(),
        });
      }
    }

    res.status(201).json({
      _id:   user._id,
      name:  user.name,
      email: user.email,
      role:  user.role,
      city:  user.city,
      phone: user.phone,
      photo: user.photo,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── Login ─────────────────────────────────────────────────────────────────────

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id:   user._id,
        name:  user.name,
        email: user.email,
        role:  user.role,
        city:  user.city,
        phone: user.phone,
        photo: user.photo,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── Get current user ──────────────────────────────────────────────────────────

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── Update profile ────────────────────────────────────────────────────────────

const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const allowed = ['name','phone','city','country','bio','area','exp','fee','photo'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = ['exp','fee'].includes(field)
          ? Number(req.body[field])
          : req.body[field];
      }
    });

    const updated = await user.save();

    // If the user is a lawyer, keep their Lawyer profile in sync
    if (user.role === 'lawyer') {
      await Lawyer.findOneAndUpdate(
        { userId: user._id },
        {
          name:  updated.name,
          phone: updated.phone || '',
          city:  updated.city  || '',
          area:  updated.area  || '',
          exp:   updated.exp   || 0,
          fee:   updated.fee   || 0,
          bio:   updated.bio   || '',
          photo: updated.photo || '',
        },
        { new: true }
      );
    }

    res.json({
      _id:     updated._id,
      name:    updated.name,
      email:   updated.email,
      role:    updated.role,
      phone:   updated.phone,
      city:    updated.city,
      country: updated.country,
      bio:     updated.bio,
      area:    updated.area,
      exp:     updated.exp,
      fee:     updated.fee,
      photo:   updated.photo,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: list users (defaults to clients for dashboard management)
const getUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: create a client or other user account
const createUserByAdmin = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = 'client',
      phone = '',
      city = '',
      status = 'active',
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      phone,
      city,
      status,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      city: user.city,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: update user account
const updateUserByAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const allowed = ['name', 'email', 'phone', 'city', 'role', 'status'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(req.body.password, salt);
    }

    const updated = await user.save();

    res.json({
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      phone: updated.phone,
      city: updated.city,
      status: updated.status,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: delete user account
const deleteUserByAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await user.deleteOne();
    res.json({ message: 'User removed successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateUserProfile,
  getUsers,
  createUserByAdmin,
  updateUserByAdmin,
  deleteUserByAdmin,
};
