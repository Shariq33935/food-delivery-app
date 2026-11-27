// Pure pricing helpers: easy to unit test.
function calcTotal(items) {
  if (!Array.isArray(items)) throw new TypeError('items must be an array');
  return items.reduce((sum, i) => {
    if (!(i.price >= 0) || !Number.isInteger(i.qty) || i.qty < 0) {
      throw new Error('invalid item');
    }
    return sum + i.price * i.qty;
  }, 0);
}

// Flat delivery fee, free for big orders.
function withDelivery(subtotal, fee = 150, freeAbove = 2000) {
  if (subtotal === 0) return 0;
  return subtotal >= freeAbove ? subtotal : subtotal + fee;
}

module.exports = { calcTotal, withDelivery };
