import 'dotenv/config';
import { createApp } from './app.js';
import { closePool } from './config/db.js';
import { initDatabase } from './config/initDb.js';

const PORT = Number(process.env.PORT || 5000);
const AUTO_INIT_DB = String(process.env.AUTO_INIT_DB ?? 'true').toLowerCase() !== 'false';

async function startServer() {
  if (AUTO_INIT_DB) {
    try {
      await initDatabase();
      console.log('[DB] MySQL database and students table verified.');
    } catch (error) {
      console.warn(
        `[DB] Could not auto-initialize MySQL on startup (${error.code || error.message}). ` +
          'The API will still start, and database endpoints will report 503 until MySQL is reachable.'
      );
    }
  }

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`[API] Server listening on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    console.log('\n[API] Shutting down gracefully...');
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer();
