import { v4 as uuidv4 } from 'uuid';
import { query } from '../config/db.js';
import { slugify } from '../utils/slugify.js';

async function loadProductRelations(productId) {
  const [sizes, colors, images] = await Promise.all([
    query('SELECT size_value FROM product_sizes WHERE product_id = ? ORDER BY size_value', [productId]),
    query('SELECT color_name, color_hex FROM product_colors WHERE product_id = ? ORDER BY color_name', [productId]),
    query('SELECT image_url FROM product_images WHERE product_id = ? ORDER BY sort_order, id', [productId]),
  ]);

  return {
    sizes: sizes.map((item) => item.size_value),
    colors: colors.map((item) => ({ name: item.color_name, hex: item.color_hex })),
    images: images.map((item) => item.image_url),
  };
}

export async function mapProduct(row) {
  const relations = await loadProductRelations(row.id);
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    shortDescription: row.short_description,
    description: row.description,
    price: Number(row.price),
    salePrice: row.sale_price === null ? undefined : Number(row.sale_price),
    bundlePrice: row.bundle_price === null ? undefined : Number(row.bundle_price),
    category: row.category,
    productType: row.product_type,
    sizes: relations.sizes,
    colors: relations.colors,
    images: relations.images,
    stock: Number(row.stock),
    featured: Boolean(row.featured),
    isNew: Boolean(row.is_new),
    onSale: Boolean(row.on_sale),
    bestSeller: Boolean(row.best_seller),
    active: Boolean(row.active),
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function getProductById(productId) {
  const rows = await query('SELECT * FROM products WHERE id = ?', [productId]);
  if (!rows.length) return null;
  return mapProduct(rows[0]);
}

export async function listProducts({ includeInactive = false } = {}) {
  const sql = includeInactive
    ? 'SELECT * FROM products ORDER BY created_at DESC'
    : 'SELECT * FROM products WHERE active = 1 ORDER BY created_at DESC';
  const rows = await query(sql);
  return Promise.all(rows.map(mapProduct));
}

async function saveRelations(productId, payload) {
  await query('DELETE FROM product_sizes WHERE product_id = ?', [productId]);
  await query('DELETE FROM product_colors WHERE product_id = ?', [productId]);
  await query('DELETE FROM product_images WHERE product_id = ?', [productId]);

  for (const size of payload.sizes || []) {
    await query('INSERT INTO product_sizes (id, product_id, size_value) VALUES (?, ?, ?)', [uuidv4(), productId, size]);
  }

  for (const color of payload.colors || []) {
    await query(
      'INSERT INTO product_colors (id, product_id, color_name, color_hex) VALUES (?, ?, ?, ?)',
      [uuidv4(), productId, color.name, color.hex],
    );
  }

  for (const [index, image] of (payload.images || []).entries()) {
    await query(
      'INSERT INTO product_images (id, product_id, image_url, sort_order) VALUES (?, ?, ?, ?)',
      [uuidv4(), productId, image, index],
    );
  }
}

function normalizeProductPayload(body) {
  return {
    name: body.name,
    slug: body.slug || slugify(body.name),
    sku: body.sku,
    shortDescription: body.shortDescription,
    description: body.description,
    price: Number(body.price),
    salePrice: body.salePrice ? Number(body.salePrice) : null,
    bundlePrice: body.bundlePrice ? Number(body.bundlePrice) : null,
    category: body.category,
    productType: body.productType || 'sapato',
    stock: Number(body.stock || 0),
    featured: body.featured ? 1 : 0,
    isNew: body.isNew ? 1 : 0,
    onSale: body.onSale ? 1 : 0,
    bestSeller: body.bestSeller ? 1 : 0,
    active: body.active === false ? 0 : 1,
    sizes: Array.isArray(body.sizes) ? body.sizes.filter(Boolean) : [],
    colors: Array.isArray(body.colors) ? body.colors.filter((item) => item?.name && item?.hex) : [],
    images: Array.isArray(body.images) ? body.images.filter(Boolean) : [],
  };
}

export async function createProduct(body) {
  const payload = normalizeProductPayload(body);
  const id = uuidv4();

  await query(
    `INSERT INTO products (id, name, slug, sku, short_description, description, price, sale_price, bundle_price, category, product_type, stock, featured, is_new, on_sale, best_seller, active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      payload.name,
      payload.slug,
      payload.sku,
      payload.shortDescription,
      payload.description,
      payload.price,
      payload.salePrice,
      payload.bundlePrice,
      payload.category,
      payload.productType,
      payload.stock,
      payload.featured,
      payload.isNew,
      payload.onSale,
      payload.bestSeller,
      payload.active,
    ],
  );

  await saveRelations(id, payload);
  return getProductById(id);
}

export async function updateProduct(productId, body) {
  const payload = normalizeProductPayload(body);

  await query(
    `UPDATE products
     SET name = ?, slug = ?, sku = ?, short_description = ?, description = ?, price = ?, sale_price = ?, bundle_price = ?, category = ?, product_type = ?, stock = ?, featured = ?, is_new = ?, on_sale = ?, best_seller = ?, active = ?
     WHERE id = ?`,
    [
      payload.name,
      payload.slug,
      payload.sku,
      payload.shortDescription,
      payload.description,
      payload.price,
      payload.salePrice,
      payload.bundlePrice,
      payload.category,
      payload.productType,
      payload.stock,
      payload.featured,
      payload.isNew,
      payload.onSale,
      payload.bestSeller,
      payload.active,
      productId,
    ],
  );

  await saveRelations(productId, payload);
  return getProductById(productId);
}

export async function deleteProduct(productId) {
  await query('DELETE FROM products WHERE id = ?', [productId]);
}
