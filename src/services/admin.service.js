import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../config/db.js';
import { env } from '../config/env.js';

export async function ensureAdminSeed() {
  const rows = await query('SELECT id FROM admins WHERE username = ?', [env.adminUsername]);
  if (rows.length) return;

  const passwordHash = await bcrypt.hash(env.adminPassword, 10);
  await query(
    'INSERT INTO admins (id, username, password_hash) VALUES (?, ?, ?)',
    [uuidv4(), env.adminUsername, passwordHash],
  );
}

export async function authenticateAdmin(username, password) {
  const rows = await query('SELECT * FROM admins WHERE username = ?', [username]);
  if (!rows.length) return null;

  const admin = rows[0];
  const valid = await bcrypt.compare(password || '', admin.password_hash);
  if (!valid) return null;

  return { id: admin.id, username: admin.username };
}
