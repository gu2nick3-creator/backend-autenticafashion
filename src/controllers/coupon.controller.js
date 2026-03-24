import { createCoupon, deleteCoupon, listCoupons, validateCoupon } from '../services/coupon.service.js';
import { ok } from '../utils/http.js';

export async function getCoupons(_req, res) {
  return ok(res, await listCoupons());
}

export async function createCouponAction(req, res) {
  return ok(res, await createCoupon(req.body));
}

export async function deleteCouponAction(req, res) {
  return ok(res, await deleteCoupon(req.params.id));
}

export async function validateCouponAction(req, res) {
  const data = await validateCoupon(req.query.code, req.query.subtotal);
  return ok(res, data);
}
