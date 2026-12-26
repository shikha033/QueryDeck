const express = require('express');
const ctrl = require('../controllers/authController');
const reset = require('../controllers/passwordResetController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public
router.post('/signup', ctrl.signup);
router.post('/login', ctrl.login);
router.post('/forgot-password', reset.forgotPassword);
router.post('/reset-password', reset.resetPassword);

// Protected
router.post('/logout', protect, ctrl.logout);
router.get('/verify-token', protect, ctrl.verifyToken);
router.get('/profile', protect, ctrl.getProfile);
router.put('/profile', protect, ctrl.updateProfile);
router.put('/change-password', protect, ctrl.changePassword);
router.delete('/account', protect, ctrl.deleteAccount);

module.exports = router;
