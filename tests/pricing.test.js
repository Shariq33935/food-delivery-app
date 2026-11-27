const { calcTotal, withDelivery } = require('../src/pricing');

describe('calcTotal', () => {
  test('sums price x quantity', () => {
    expect(calcTotal([{ price: 650, qty: 2 }, { price: 90, qty: 3 }])).toBe(1570);
  });
  test('empty list is zero', () => {
    expect(calcTotal([])).toBe(0);
  });
  test('rejects negative quantity', () => {
    expect(() => calcTotal([{ price: 100, qty: -1 }])).toThrow('invalid item');
  });
  test('rejects non-array input', () => {
    expect(() => calcTotal('x')).toThrow(TypeError);
  });
});

describe('withDelivery', () => {
  test('adds the fee on small orders', () => {
    expect(withDelivery(1000)).toBe(1150);
  });
  test('free delivery on large orders', () => {
    expect(withDelivery(2500)).toBe(2500);
  });
  test('no fee for an empty order', () => {
    expect(withDelivery(0)).toBe(0);
  });
});
