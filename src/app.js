import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import { env } from './config/env.js';
import { ok, fail } from './utils/http.js';

export function createApp() {
  const app = express();

  app.use(cors({
    origin(origin, callback) {
      if (!origin || !env.corsOrigins.length || env.corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('Origem não permitida pelo CORS.'));
    },
    credentials: true,
  }));

  app.use(express.json({ limit: '15mb' }));

  app.get('/health', (_req, res) => ok(res, { status: 'ok' }));
  app.use('/api', routes);

  app.use((err, _req, res, _next) => {
    if (err?.message === 'Origem não permitida pelo CORS.') {
      return fail(res, 403, err.message);
    }
    return fail(res, err?.statusCode || 500, err?.message || 'Erro interno.');
  });

  return app;
}
