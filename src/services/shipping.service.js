export async function estimateShipping({ subtotal = 0, state = '', city = '' }) {
  const shipping = Number(subtotal) >= 399 ? 0 : 24.9;
  return { shipping, state, city };
}
