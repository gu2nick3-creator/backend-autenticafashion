import { v4 as uuidv4 } from 'uuid';
import { query } from '../config/db.js';

function mapCoupon(row) {
  return {
    id: row.id,
    code: row.code,
    type: row.type,
    value: Number(row.value),
    minValue: Number(row.min_value),
    maxUses: Number(row.max_uses),
    usedCount: Number(row.used_count),
    expiresAt: row.expires_at ? String(row.expires_at) : '',
    active: Boolean(row.active),
  };
}

export async function listCoupons() {
  const rows = await query('SELECT * FROM coupons ORDER BY created_at DESC');
  return rows.map(mapCoupon);
}

export async function createCoupon(body) {
  await query(
    'INSERT INTO coupons (id, code, type, value, min_value, max_uses, expires_at, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [
      uuidv4(),
      String(body.code || '').toUpperCase(),
      body.type,
      Number(body.value || 0),
      Number(body.minValue || 0),
      Number(body.maxUses || 100),
      body.expiresAt || null,
      body.active ? 1 : 0,
    ],
  );

  return { success: true };
}

export async function deleteCoupon(couponId) {
  await query('DELETE FROM coupons WHERE id = ?', [couponId]);
  return { success: true };
}

export async function validateCoupon(code, subtotal) {
  const rows = await query('SELECT * FROM coupons WHERE code = ? AND active = 1', [String(code || '').toUpperCase()]);
  if (!rows.length) {
    const error = new Error('Cupom não encontrado.');
    error.statusCode = 404;
    throw error;
  }

  const coupon = rows[0];
  const subtotalNumber = Number(subtotal || 0);

  if (subtotalNumber < Number(coupon.min_value)) {
    const error = new Error('Valor mínimo não atingido para este cupom.');
    error.statusCode = 400;
    throw error;
  }

  let discount = coupon.type === 'percentage'
    ? subtotalNumber * (Number(coupon.value) / 100)
    : Number(coupon.value);

  if (discount > subtotalNumber) discount = subtotalNumber;

  return {
    coupon: mapCoupon(coupon),
    discount,
  };
}
