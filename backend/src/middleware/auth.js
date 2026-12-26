const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verifies "Authorization: Bearer <token>" and attaches req.user
const protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided, please login' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError'
        ? 'Token expired, please login again'
        : 'Invalid token, please login again';
    return res.status(401).json({ success: false, message });
  }

  try {
    const exists = await User.exists({ _id: decoded.id });
    if (!exists) {
      return res.status(401).json({ success: false, message: 'Invalid token, please login again' });
    }
    req.user = { id: decoded.id };
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { protect };
