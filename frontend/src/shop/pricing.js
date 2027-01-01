export const lineAmount = (price, quantity) => price * quantity;
export const deliveryFee = (subtotal, discount) => subtotal - discount >= 3600 ? 0 : 99;

export function calculateOrder(products) {
  const subtotal = products.reduce((sum, product) => sum + lineAmount(product.price, product.quantity), 0)
  const discount = subtotal >= 3000 ? Math.round(subtotal / 10) : 0
  const delivery = products.length ? deliveryFee(subtotal, discount) : 0
  return {subtotal, discount, delivery, total: subtotal - discount + delivery}
}
