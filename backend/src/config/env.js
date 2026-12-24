// Validates environment variables at startup so misconfiguration fails fast with a clear message.
const REQUIRED = ['MONGODB_URI', 'JWT_SECRET'];

function loadEnv() {
  const missing = REQUIRED.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Missing required environment variable(s): ${missing.join(', ')}. See backend/.env.example`);
  }

  const isProduction = process.env.NODE_ENV === 'production';
  if (isProduction && process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production');
  }
  if (isProduction && !process.env.CLIENT_URL) {
    throw new Error('CLIENT_URL must be set in production (your Vercel URL, e.g. https://querydeck.vercel.app)');
  }

  return {
    isProduction,
    port: Number(process.env.PORT) || 5000,
    clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',')
      .map((o) => o.trim().replace(/\/$/, ''))
      .filter(Boolean),
  };
}

module.exports = { loadEnv };
