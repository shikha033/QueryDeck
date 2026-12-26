const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ success: false, message: 'Malformed JSON in request body' });
  }
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)[0]?.message || 'Validation failed';
    return res.status(400).json({ success: false, message });
  }
  if (err.code === 11000) {
    const message = err.keyPattern?.email
      ? 'This email is already registered'
      : 'This name is already in use';
    return res.status(409).json({ success: false, message });
  }

  const status = err.status || err.statusCode || 500;
  if (process.env.NODE_ENV !== 'production') console.error(err);

  res.status(status).json({
    success: false,
    message: status === 500 ? 'Something went wrong on our side. Please try again.' : err.message,
  });
};

module.exports = { notFound, errorHandler };
