import { createCustomer, authenticateCustomer, getCustomerById, addCustomerAddress, listCustomers } from '../services/customer.service.js';
import { listOrdersByCustomer } from '../services/order.service.js';
import { signToken } from '../services/token.service.js';
import { fail, ok } from '../utils/http.js';

export async function registerCustomer(req, res) {
  const { name, email, phone, cpf, password } = req.body || {};

  if (!name || !email || !phone || !password) {
    return fail(res, 400, 'Preencha os campos obrigatórios.');
  }

  const customer = await createCustomer({ name, email, phone, cpf, password });
  return ok(res, {
    token: signToken({ role: 'customer', customerId: customer.id }),
    user: customer,
  });
}

export async function loginCustomer(req, res) {
  const { email, password } = req.body || {};
  const customer = await authenticateCustomer(email, password);

  if (!customer) {
    return fail(res, 401, 'E-mail ou senha inválidos.');
  }

  return ok(res, {
    token: signToken({ role: 'customer', customerId: customer.id }),
    user: customer,
  });
}

export async function getCurrentCustomer(req, res) {
  const customer = await getCustomerById(req.user.customerId);
  return ok(res, customer);
}

export async function getCustomers(_req, res) {
  const customers = await listCustomers();
  return ok(res, customers);
}

export async function createCustomerAddress(req, res) {
  const { zipCode, street, number, complement, neighborhood, city, state } = req.body || {};

  if (!zipCode || !street || !number || !neighborhood || !city || !state) {
    return fail(res, 400, 'Preencha os campos obrigatórios do endereço.');
  }

  const customer = await addCustomerAddress(req.user.customerId, {
    zipCode,
    street,
    number,
    complement,
    neighborhood,
    city,
    state,
  });

  return ok(res, customer, 'Endereço salvo com sucesso.');
}

export async function getCustomerOrders(req, res) {
  const orders = await listOrdersByCustomer(req.user.customerId);
  return ok(res, orders);
}
