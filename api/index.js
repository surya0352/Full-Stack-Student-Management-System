import { createApp } from '../server/src/app.js';
import { initDatabase } from '../server/src/config/initDb.js';

let dbInitialized = false;
let initPromise = null;

async function ensureDatabaseInitialized() {
  if (dbInitialized) return;
  const autoInit = String(process.env.AUTO_INIT_DB ?? 'true').toLowerCase() !== 'false';
  const hasDbConfig = Boolean(process.env.DATABASE_URL?.trim() || process.env.DB_HOST?.trim());
  if (!autoInit || !hasDbConfig) return;

  if (!initPromise) {
    initPromise = initDatabase()
      .then(() => {
        dbInitialized = true;
      })
      .catch((err) => {
        initPromise = null;
        console.warn('[Vercel API] Database auto-init skipped/failed:', err.code || err.message);
      });
  }

  await initPromise;
}

const app = createApp();

export default async function handler(req, res) {
  await ensureDatabaseInitialized();
  return app(req, res);
}
