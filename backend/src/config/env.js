const dotenv = require('dotenv');
dotenv.config();

const crypto = require('node:crypto');

// Validate JWT_SECRET in production
if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.error('[FATAL] JWT_SECRET environment variable is required in production mode');
  console.error('[FATAL] Set JWT_SECRET to a strong random value (minimum 32 characters)');
  console.error('[FATAL] Generate with: openssl rand -hex 32');
  process.exit(1);
}

// Warn if using default in development
const jwtSecret = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.JWT_SECRET && process.env.NODE_ENV !== 'production') {
  console.warn('[WARNING] JWT_SECRET not set. Using random value (tokens will invalidate on restart)');
  console.warn('[WARNING] Set JWT_SECRET in .env file for token persistence');
}

// Hosted environments (Render sets RENDER=true) have ephemeral disks: the SQLite fallback
// is wiped on every restart/redeploy, so all accounts and data disappear. Make that loud.
const isHosted = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);
if (isHosted && !process.env.DATABASE_URL) {
  console.warn('[WARNING] DATABASE_URL is not set: falling back to SQLite on an ephemeral disk.');
  console.warn('[WARNING] All users and data will be lost on the next restart or deploy.');
  console.warn('[WARNING] Set DATABASE_URL to a Postgres connection string (e.g. Supabase pooler).');
}

module.exports = {
  PORT: process.env.PORT || 4000,
  IS_HOSTED: isHosted,
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  MAX_FAILED_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION_MINUTES: 15,
  DEFAULT_RETENTION_DAYS: 90,
  DB_PATH: process.env.DB_PATH || './look_system.db',
  // When set (e.g. a Supabase Postgres connection string), the backend uses
  // Postgres via `pg` instead of the local SQLite file. Unset = SQLite (dev/test default).
  DATABASE_URL: process.env.DATABASE_URL || null,
  // Set to the literal string "false" to disable TLS for a local/self-hosted Postgres
  // that doesn't terminate SSL. Supabase and most managed Postgres require SSL, so the
  // default is to use it (with certificate validation relaxed for managed poolers whose
  // chain Node doesn't always validate cleanly).
  DATABASE_SSL: process.env.DATABASE_SSL !== 'false'
};
