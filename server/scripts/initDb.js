import 'dotenv/config';
import { closePool } from '../src/config/db.js';
import { initDatabase } from '../src/config/initDb.js';

try {
  await initDatabase();
  console.log('Database and students table initialized successfully.');
} catch (error) {
  console.error('Failed to initialize database:', error.message);
  process.exitCode = 1;
} finally {
  await closePool();
}
