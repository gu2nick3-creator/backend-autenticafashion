import { authenticateAdmin } from '../services/admin.service.js';
import { signToken } from '../services/token.service.js';
import { fail, ok } from '../utils/http.js';

export async function loginAdmin(req, res) {
  const { username, password } = req.body || {};
  const admin = await authenticateAdmin(username, password);

  if (!admin) {
    return fail(res, 401, 'Login inválido.');
  }

  return ok(res, {
    token: signToken({ role: 'admin', adminId: admin.id }),
    user: { username: admin.username },
  });
}
