import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkDatabaseHealth } from './config/db.js';
import { createStudentController } from './controllers/studentController.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createStudentModel } from './models/studentModel.js';
import { createStudentRouter } from './routes/studentRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp({ studentModel, healthCheck = checkDatabaseHealth } = {}) {
  const app = express();
  const model = studentModel || createStudentModel();
  const studentController = createStudentController(model);

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (process.env.VERCEL_URL) {
    allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    allowedOrigins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }

  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      const host = req.header('Host');
      const isSameHost = origin && host && (origin === `https://${host}` || origin === `http://${host}`);

      if (!origin || isSameHost || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, { origin: true, credentials: true });
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    })
  );
  app.use(express.json({ limit: '1mb' }));

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.get('/api/health', async (_req, res) => {
    const db = await healthCheck();
    const status = db.connected ? 200 : 503;
    res.status(status).json({
      success: db.connected,
      service: 'student-management-api',
      timestamp: new Date().toISOString(),
      database: db
    });
  });

  app.use('/api/students', createStudentRouter(studentController));

  const clientDistPath = path.resolve(__dirname, '../../client/dist');
  if (process.env.NODE_ENV === 'production' && existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      return res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
