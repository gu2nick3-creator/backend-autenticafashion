import { createProduct, deleteProduct, getProductById, listProducts, updateProduct } from '../services/product.service.js';
import { fail, ok } from '../utils/http.js';

function validateProductBody(body) {
  if (!body?.name || !body?.sku || !body?.shortDescription || !body?.description || !body?.category) {
    return 'Preencha os campos obrigatórios do produto.';
  }
  if (Number(body?.price || 0) <= 0) {
    return 'Preço inválido.';
  }
  if (!Array.isArray(body?.sizes) || !body.sizes.length) {
    return 'Informe ao menos um tamanho.';
  }
  if (!Array.isArray(body?.colors) || !body.colors.length) {
    return 'Informe ao menos uma cor.';
  }
  if (!Array.isArray(body?.images) || !body.images.length) {
    return 'Informe ao menos uma imagem.';
  }
  return null;
}

export async function getProducts(req, res) {
  const includeInactive = req.user?.role === 'admin';
  const products = await listProducts({ includeInactive });
  return ok(res, products);
}

export async function getProduct(req, res) {
  const product = await getProductById(req.params.id);
  if (!product) return fail(res, 404, 'Produto não encontrado.');
  return ok(res, product);
}

export async function createProductAction(req, res) {
  const validationError = validateProductBody(req.body);
  if (validationError) return fail(res, 400, validationError);

  const product = await createProduct(req.body);
  return ok(res, product);
}

export async function updateProductAction(req, res) {
  const validationError = validateProductBody(req.body);
  if (validationError) return fail(res, 400, validationError);

  const product = await updateProduct(req.params.id, req.body);
  return ok(res, product);
}

export async function deleteProductAction(req, res) {
  await deleteProduct(req.params.id);
  return ok(res, { success: true });
}
