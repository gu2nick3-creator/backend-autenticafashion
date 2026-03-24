import { v4 as uuidv4 } from 'uuid';
import { query } from '../config/db.js';
import { getCustomerById, increaseCustomerSpent, ensureOrderAddressSaved } from './customer.service.js';

async function getOrderItems(orderId) {
  const rows = await query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
  return rows.map((item) => ({
    product: {
      id: item.product_id,
      name: item.product_name,
      slug: item.product_slug,
      sku: item.product_sku,
      images: item.product_image ? [item.product_image] : [],
      price: Number(item.unit_price),
      salePrice: undefined,
      bundlePrice: undefined,
      category: '',
      productType: 'sapato',
      sizes: [],
      colors: [],
      stock: 0,
      featured: false,
      isNew: false,
      onSale: false,
      bestSeller: false,
      active: true,
      rating: 5,
      reviewCount: 0,
      shortDescription: '',
      description: '',
      createdAt: new Date().toISOString(),
    },
    quantity: Number(item.quantity),
    size: item.size_value,
    color: item.color_name || '',
  }));
}

async function mapGuestCustomer(row) {
  return {
    id: 'guest',
    name: row.customer_name,
    email: row.customer_email,
    phone: row.customer_phone,
    cpf: row.customer_cpf || '',
    orders: [row.id],
    totalSpent: Number(row.total),
    createdAt: new Date(row.created_at).toISOString(),
    addresses: [],
  };
}

export async function mapOrder(row) {
  const customer = row.customer_id
    ? await getCustomerById(row.customer_id)
    : await mapGuestCustomer(row);

  return {
    id: row.id,
    items: await getOrderItems(row.id),
    status: row.status,
    total: Number(row.total),
    subtotal: Number(row.subtotal),
    shipping: Number(row.shipping),
    discount: Number(row.discount_value),
    couponCode: row.coupon_code || undefined,
    trackingCode: row.tracking_code || undefined,
    customer,
    address: {
      zipCode: row.zip_code,
      street: row.street,
      number: row.number_value,
      complement: row.complement || '',
      neighborhood: row.neighborhood,
      city: row.city,
      state: row.state,
    },
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

export async function listOrdersForUser(user) {
  const rows = user.role === 'admin'
    ? await query('SELECT * FROM orders ORDER BY created_at DESC')
    : await query('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC', [user.customerId]);

  return Promise.all(rows.map(mapOrder));
}

export async function listOrdersByCustomer(customerId) {
  const rows = await query('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC', [customerId]);
  return Promise.all(rows.map(mapOrder));
}

export async function createOrder(body, customerId = null) {
  const orderId = uuidv4();

  await query(
    `INSERT INTO orders (id, customer_id, status, total, subtotal, shipping, discount_value, coupon_code, customer_name, customer_email, customer_phone, customer_cpf, zip_code, street, number_value, complement, neighborhood, city, state)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      orderId,
      customerId,
      body.status || 'pending',
      Number(body.total || 0),
      Number(body.subtotal || 0),
      Number(body.shipping || 0),
      Number(body.discount || 0),
      body.couponCode || null,
      body.customer.name,
      body.customer.email,
      body.customer.phone,
      body.customer.cpf || null,
      body.address.zipCode,
      body.address.street,
      body.address.number,
      body.address.complement || null,
      body.address.neighborhood,
      body.address.city,
      body.address.state,
    ],
  );

  for (const item of body.items || []) {
    await query(
      `INSERT INTO order_items (id, order_id, product_id, product_name, product_slug, product_sku, product_image, unit_price, quantity, size_value, color_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        uuidv4(),
        orderId,
        item.product.id,
        item.product.name,
        item.product.slug,
        item.product.sku || '',
        item.product.images?.[0] || null,
        Number(item.product.salePrice || item.product.price || 0),
        Number(item.quantity || 1),
        item.size,
        item.color || null,
      ],
    );
  }

  if (customerId) {
    await increaseCustomerSpent(customerId, Number(body.total || 0));
    await ensureOrderAddressSaved(customerId, body.address);
  }

  return { id: orderId };
}

export async function updateOrderStatus(orderId, status) {
  await query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
  return { success: true };
}

export async function updateOrderTracking(orderId, trackingCode) {
  await query('UPDATE orders SET tracking_code = ? WHERE id = ?', [trackingCode || null, orderId]);
  return { success: true };
}
