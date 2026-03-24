import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { createOrder, listOrdersForUser, updateOrderStatus, updateOrderTracking } from '../services/order.service.js';
import { ok } from '../utils/http.js';

function getCustomerIdFromOptionalToken(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    return decoded.role === 'customer' ? decoded.customerId : null;
  } catch {
    return null;
  }
}

export async function getOrders(req, res) {
  return ok(res, await listOrdersForUser(req.user));
}

export async function createOrderAction(req, res) {
  const customerId = getCustomerIdFromOptionalToken(req);
  const created = await createOrder(req.body, customerId);
  return ok(res, created);
}

export async function updateOrderStatusAction(req, res) {
  return ok(res, await updateOrderStatus(req.params.id, req.body.status));
}

export async function updateOrderTrackingAction(req, res) {
  return ok(res, await updateOrderTracking(req.params.id, req.body.trackingCode));
}
