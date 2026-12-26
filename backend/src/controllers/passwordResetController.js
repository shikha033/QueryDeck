const crypto = require('crypto');
const validator = require('validator');
const User = require('../models/User');
const { sendEmail } = require('../utils/mailer');
const { isStrongPassword, PASSWORD_MESSAGE } = require('../utils/validators');

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes
const fail = (res, status, message) => res.status(status).json({ success: false, message });
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const frontendUrl = () => (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim().replace(/\/$/, '');

// POST /api/auth/forgot-password  { email }
// Always returns the same response so attackers can't discover which emails are registered.
exports.forgotPassword = async (req, res, next) => {
  const genericReply = {
    success: true,
    message: 'If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.',
  };

  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!validator.isEmail(email)) return fail(res, 400, 'Please enter a valid email address');

    const user = await User.findOne({ email });
    if (!user) return res.json(genericReply);

    const token = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = hashToken(token);
    user.passwordResetExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await user.save();

    const link = `${frontendUrl()}/reset-password/${token}`;
    try {
      await sendEmail({
        to: user.email,
        subject: 'Reset your QueryDeck password',
        text: `Hi ${user.name},\n\nWe received a request to reset your password. Open this link within 30 minutes:\n${link}\n\nIf you didn't request this, you can ignore this email.`,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:auto;color:#1C2A27">
            <h2 style="color:#659287">Reset your password</h2>
            <p>Hi ${user.name}, we received a request to reset your QueryDeck password.</p>
            <p><a href="${link}" style="display:inline-block;background:#659287;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">Reset password</a></p>
            <p style="font-size:13px;color:#667">This link expires in 30 minutes. If you didn't ask for this, ignore this email.</p>
          </div>`,
      });
    } catch (mailError) {
      // Don't leak mail failures to the client, but clear the token so it can't be used blindly
      console.error('Password reset email failed:', mailError.message);
      user.passwordResetToken = null;
      user.passwordResetExpires = null;
      await user.save();
    }

    return res.json(genericReply);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/reset-password  { token, password, confirmPassword }
exports.resetPassword = async (req, res, next) => {
  try {
    const { token = '', password = '', confirmPassword = '' } = req.body;

    if (!token) return fail(res, 400, 'This reset link is invalid');
    if (!isStrongPassword(password)) return fail(res, 400, PASSWORD_MESSAGE);
    if (password !== confirmPassword) return fail(res, 400, 'Passwords do not match');

    const user = await User.findOne({
      passwordResetToken: hashToken(token),
      passwordResetExpires: { $gt: new Date() },
    }).select('+passwordResetToken +passwordResetExpires +password');

    if (!user) {
      return fail(res, 400, 'This reset link is invalid or has expired. Request a new one.');
    }

    user.password = password;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    await user.save();

    res.json({ success: true, message: 'Your password has been reset. You can sign in now.' });
  } catch (error) {
    next(error);
  }
};
