// Min 8 chars, at least one lowercase, one uppercase and one number
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

const PASSWORD_MESSAGE =
  'Password must be at least 8 characters and include an uppercase letter, a lowercase letter and a number';

const isStrongPassword = (password) =>
  typeof password === 'string' && PASSWORD_RULE.test(password);

module.exports = { isStrongPassword, PASSWORD_MESSAGE };
