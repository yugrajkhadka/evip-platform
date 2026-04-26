const jwt = require('jsonwebtoken');
const { User } = require('../models');

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.validatedBody;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const allowedRole = req.user?.role === 'admin' ? role : 'viewer';
    const user = await User.create({ name, email, password, role: allowedRole });
    const token = generateToken(user);

    res.status(201).json({ user, token });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.validatedBody;

    const user = await User.findOne({ where: { email, isActive: true } });
    if (!user || !(await user.validatePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    await user.update({ lastLogin: new Date() });
    const token = generateToken(user);

    res.json({ user, token });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res) => {
  res.json({ user: req.user });
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, email, password, currentPassword } = req.validatedBody;

    if (password) {
      const valid = await req.user.validatePassword(currentPassword);
      if (!valid) {
        return res.status(400).json({ error: 'Current password is incorrect' });
      }
    }

    if (email && email !== req.user.email) {
      const exists = await User.findOne({ where: { email } });
      if (exists) return res.status(409).json({ error: 'Email already in use' });
    }

    await req.user.update({ name, email, password });
    res.json({ user: req.user });
  } catch (error) {
    next(error);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
    });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, role, isActive } = req.body;

    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    await user.update({ name, email, role, isActive });
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getProfile, updateProfile, listUsers, updateUser };
