const jwt = require('jsonwebtoken');
const validator = require('validator');
const User = require('../models/User');
const { isStrongPassword, PASSWORD_MESSAGE } = require('../utils/validators');

const signToken = (id, expiresIn = process.env.JWT_EXPIRE || '7d') =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn });

const fail = (res, status, message) => res.status(status).json({ success: false, message });

// POST /api/auth/signup
exports.signup = async (req, res, next) => {
  try {
    const { name = '', email = '', password = '', confirmPassword = '' } = req.body;

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      return fail(res, 400, 'Please fill in all required fields');
    }
    if (name.trim().length < 3) return fail(res, 400, 'Name must be at least 3 characters');
    if (!validator.isEmail(email)) return fail(res, 400, 'Please provide a valid email address');
    if (!isStrongPassword(password)) return fail(res, 400, PASSWORD_MESSAGE);
    if (password !== confirmPassword) return fail(res, 400, 'Passwords do not match');

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      return fail(res, 409, 'This email is already registered. Please sign in instead.');
    }

    const user = await User.create({ name: name.trim(), email: normalizedEmail, password });
    user.lastLogin = new Date();
    await user.save();

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token: signToken(user._id),
      user: user.toPublicJSON(),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email = '', password = '', rememberMe = false } = req.body;

    if (!email || !password) return fail(res, 400, 'Please enter your email and password');

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    const valid = user && (await user.matchPassword(password));
    if (!valid) return fail(res, 401, 'Invalid email or password');

    user.lastLogin = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Welcome back!',
      token: signToken(user._id, rememberMe ? '30d' : undefined),
      user: user.toPublicJSON(),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout  (JWTs are stateless; the client drops the token)
exports.logout = (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
};

// GET /api/auth/verify-token  and  GET /api/auth/profile
exports.verifyToken = exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return fail(res, 404, 'User not found');
    res.json({ success: true, user: user.toPublicJSON() });
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return fail(res, 404, 'User not found');

    const { name, bio, theme, notifications } = req.body;

    if (name !== undefined) {
      if (name.trim().length < 3) return fail(res, 400, 'Name must be at least 3 characters');
      user.name = name.trim();
    }
    if (bio !== undefined) user.bio = String(bio).slice(0, 500);
    if (theme !== undefined) {
      if (!['light', 'dark'].includes(theme)) return fail(res, 400, 'Invalid theme value');
      user.theme = theme;
    }
    if (notifications !== undefined) user.notifications = Boolean(notifications);

    await user.save();
    res.json({ success: true, message: 'Profile updated', user: user.toPublicJSON() });
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/change-password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return fail(res, 400, 'Please fill in all password fields');
    }
    if (!isStrongPassword(newPassword)) return fail(res, 400, PASSWORD_MESSAGE);
    if (newPassword !== confirmPassword) return fail(res, 400, 'New passwords do not match');
    if (currentPassword === newPassword) {
      return fail(res, 400, 'New password must be different from your current password');
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) return fail(res, 404, 'User not found');

    if (!(await user.matchPassword(currentPassword))) {
      return fail(res, 401, 'Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/auth/account   body: { password }
exports.deleteAccount = async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password) return fail(res, 400, 'Please enter your password to delete your account');

    const user = await User.findById(req.user.id).select('+password');
    if (!user) return fail(res, 404, 'User not found');

    if (!(await user.matchPassword(password))) return fail(res, 401, 'Password is incorrect');

    await user.deleteOne();
    res.json({ success: true, message: 'Your account has been deleted' });
  } catch (error) {
    next(error);
  }
};
