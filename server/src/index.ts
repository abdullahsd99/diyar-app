import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { existsSync } from 'node:fs';
import './db/seed.js';
import { requestsRouter } from './routes/requests.js';
import { adminRouter } from './routes/admin.js';
import { requireAdmin } from './lib/auth.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4000;

// CORS_ORIGIN can be a comma-separated allowlist (e.g. the deployed
// customer app's origin). Defaults to "*" so the first deploy works
// without any config — tighten this once you know the real frontend URL.
const corsOrigins = process.env.CORS_ORIGIN?.split(',').map((s) => s.trim()).filter(Boolean);

const app = express();
app.use(cors({ origin: corsOrigins && corsOrigins.length ? corsOrigins : true }));
app.use(express.json({ limit: '15mb' }));

app.use('/api', requestsRouter);
app.use('/api/admin', requireAdmin, adminRouter);

app.get('/admin/chats', requireAdmin, (_req, res) => {
  res.sendFile(join(__dirname, 'public', 'admin.html'));
});

// Serve the built customer app in production if it's been built.
const frontendDist = join(__dirname, '..', '..', 'app', 'dist');
if (existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/admin')) {
      next();
      return;
    }
    res.sendFile(join(frontendDist, 'index.html'));
  });
}

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'internal server error' });
});

app.listen(PORT, () => {
  console.log(`[diyar-server] listening on http://localhost:${PORT}`);
  console.log(`[diyar-server] admin inbox: http://localhost:${PORT}/admin/chats`);
});
