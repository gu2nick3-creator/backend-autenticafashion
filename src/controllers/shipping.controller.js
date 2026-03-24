import { estimateShipping } from '../services/shipping.service.js';
import { ok } from '../utils/http.js';

export async function estimateShippingAction(req, res) {
  const data = await estimateShipping({
    subtotal: req.query.subtotal,
    state: req.query.state,
    city: req.query.city,
  });
  return ok(res, data);
}
