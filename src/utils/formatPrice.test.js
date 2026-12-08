import {test} from 'node:test';
import assert from 'node:assert/strict';
import formatPrice from './formatPrice.js';

test('formatPrice: 1999 cents → 19.99 €', () => {
  assert.equal(formatPrice(1999), '19.99 €');
});

test('formatPrice: whole euros keep two decimals', () => {
  assert.equal(formatPrice(5000), '50.00 €');
});
