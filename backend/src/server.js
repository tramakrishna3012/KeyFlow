const app = require('./app');
const { PORT } = require('./config/env');
const { initDB } = require('./services/db');
const { runMigrations } = require('./services/migrations');
const { runRetentionPurgeJob } = require('./services/retentionService');

async function startServer() {
  try {
    await initDB();
    console.log('[KeyFlow DB] Database tables & indices initialized.');

    // Run database migrations
    await runMigrations();
    console.log('[KeyFlow DB] Migrations completed.');

    // Schedule daily retention purge
    setInterval(async () => {
      try {
        console.log('[KeyFlow Retention Worker] Running automated retention purge...');
        const results = await runRetentionPurgeJob();
        console.log('[KeyFlow Retention Worker] Purge complete:', results);
      } catch (err) {
        console.error('[KeyFlow Retention Worker Error]', err);
      }
    }, 24 * 60 * 60 * 1000);

    const port = Number(PORT) || 4000;
    app.listen(port, '0.0.0.0', () => {
      console.log(`[KeyFlow API] Server running on port ${port} (0.0.0.0)`);
    });
  } catch (err) {
    console.error('[KeyFlow Startup Error]', err);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
