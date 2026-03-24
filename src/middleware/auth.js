import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { fail } from '../utils/http.js';

export function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return fail(res, 401, 'Token ausente.');
  }

  try {
    req.user = jwt.verify(token, env.jwtSecret);
    return next();
  } catch {
    return fail(res, 401, 'Token inválido.');
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return fail(res, 403, 'Acesso restrito ao admin.');
  }
  return next();
}

export function customerOnly(req, res, next) {
  if (req.user?.role !== 'customer') {
    return fail(res, 403, 'Acesso restrito ao cliente.');
  }
  return next();
}

export function optionalCustomer(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    req.user = jwt.verify(token, env.jwtSecret);
  } catch {
    req.user = null;
  }
  return next();
}
