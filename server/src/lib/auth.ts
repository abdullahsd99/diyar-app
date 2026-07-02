import type { NextFunction, Request, Response } from 'express';

const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'diyar-admin';

if (!process.env.ADMIN_PASSWORD) {
  console.warn(
    '[auth] ADMIN_PASSWORD is not set — using the default admin password. Set ADMIN_USER/ADMIN_PASSWORD before deploying.',
  );
}

/** HTTP Basic Auth gate for every /admin/* route. Deliberately minimal (no
 * sessions, no user table) — swap for real staff accounts before this goes
 * anywhere near production, but an unauthenticated inbox full of customer
 * chats and supplier phone numbers is not an option even for v1. */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header?.startsWith('Basic ')) {
    const decoded = Buffer.from(header.slice(6), 'base64').toString('utf-8');
    const sep = decoded.indexOf(':');
    const user = decoded.slice(0, sep);
    const pass = decoded.slice(sep + 1);
    if (user === ADMIN_USER && pass === ADMIN_PASSWORD) {
      next();
      return;
    }
  }
  res.set('WWW-Authenticate', 'Basic realm="Diyar Admin"');
  res.status(401).send('Authentication required');
}
