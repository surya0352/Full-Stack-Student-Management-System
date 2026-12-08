import 'dotenv/config';
import { closePool } from '../src/config/db.js';
import { seedDatabase } from '../src/config/initDb.js';

try {
  const count = await seedDatabase();
  console.log(`Seeded ${count} sample student records into MySQL.`);
} catch (error) {
  console.error('Failed to seed database:', error.message);
  process.exitCode = 1;
} finally {
  await closePool();
}
