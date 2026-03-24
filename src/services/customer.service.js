import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../config/db.js';

export async function getCustomerById(customerId) {
  const rows = await query('SELECT * FROM customers WHERE id = ?', [customerId]);
  if (!rows.length) return null;

  const customer = rows[0];
  const [addressRows, orderRows] = await Promise.all([
    query('SELECT * FROM customer_addresses WHERE customer_id = ? ORDER BY created_at DESC', [customerId]),
    query('SELECT id FROM orders WHERE customer_id = ? ORDER BY created_at DESC', [customerId]),
  ]);

  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    cpf: customer.cpf || '',
    orders: orderRows.map((item) => item.id),
    totalSpent: Number(customer.total_spent),
    createdAt: new Date(customer.created_at).toISOString(),
    addresses: addressRows.map((address) => ({
      zipCode: address.zip_code,
      street: address.street,
      number: address.number_value,
      complement: address.complement || '',
      neighborhood: address.neighborhood,
      city: address.city,
      state: address.state,
    })),
  };
}

export async function createCustomer({ name, email, phone, cpf, password }) {
  const existing = await query('SELECT id FROM customers WHERE email = ?', [email]);
  if (existing.length) {
    const error = new Error('Já existe cliente com este e-mail.');
    error.statusCode = 409;
    throw error;
  }

  const id = uuidv4();
  const passwordHash = await bcrypt.hash(password, 10);

  await query(
    'INSERT INTO customers (id, name, email, phone, cpf, password_hash) VALUES (?, ?, ?, ?, ?, ?)',
    [id, name, email, phone, cpf || null, passwordHash],
  );

  return getCustomerById(id);
}

export async function authenticateCustomer(email, password) {
  const rows = await query('SELECT * FROM customers WHERE email = ?', [email]);
  if (!rows.length) return null;

  const customer = rows[0];
  const valid = await bcrypt.compare(password || '', customer.password_hash);
  if (!valid) return null;

  return getCustomerById(customer.id);
}

export async function addCustomerAddress(customerId, address) {
  await query(
    `INSERT INTO customer_addresses (id, customer_id, zip_code, street, number_value, complement, neighborhood, city, state)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      uuidv4(),
      customerId,
      address.zipCode,
      address.street,
      address.number,
      address.complement || null,
      address.neighborhood,
      address.city,
      address.state,
    ],
  );

  return getCustomerById(customerId);
}

export async function listCustomers() {
  const rows = await query('SELECT id FROM customers ORDER BY created_at DESC');
  return Promise.all(rows.map((row) => getCustomerById(row.id)));
}

export async function increaseCustomerSpent(customerId, total) {
  await query('UPDATE customers SET total_spent = total_spent + ? WHERE id = ?', [total, customerId]);
}

export async function ensureOrderAddressSaved(customerId, address) {
  const existing = await query(
    'SELECT id FROM customer_addresses WHERE customer_id = ? AND zip_code = ? AND street = ? AND number_value = ?',
    [customerId, address.zipCode, address.street, address.number],
  );

  if (existing.length) return;

  await addCustomerAddress(customerId, address);
}
