import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCheckoutPriceId, resolvePlanFromPriceId } from '../src/controllers/stripeController.js';

test('resolveCheckoutPriceId retourne un prix pour essential monthly', () => {
  const priceId = resolveCheckoutPriceId('essential', 'monthly');
  assert.equal(typeof priceId, 'string');
  assert.equal(priceId.length > 0, true);
  assert.equal(resolvePlanFromPriceId(priceId), 'essential');
});

test('resolveCheckoutPriceId retourne un prix pour pro annual', () => {
  const priceId = resolveCheckoutPriceId('pro', 'annual');
  assert.equal(typeof priceId, 'string');
  assert.equal(priceId.length > 0, true);
  assert.equal(resolvePlanFromPriceId(priceId), 'pro');
});

test('resolveCheckoutPriceId mappe le plan legacy enterprise vers pro', () => {
  const priceId = resolveCheckoutPriceId('enterprise', 'annual');
  assert.equal(typeof priceId, 'string');
  assert.equal(priceId.length > 0, true);
  assert.equal(resolvePlanFromPriceId(priceId), 'pro');
});

test('resolveCheckoutPriceId rejette plan/cycle invalides', () => {
  assert.equal(resolveCheckoutPriceId('free', 'monthly'), null);
  assert.equal(resolveCheckoutPriceId('pro', 'weekly'), null);
  assert.equal(resolveCheckoutPriceId('unknown', 'monthly'), null);
  assert.equal(resolvePlanFromPriceId('price_unknown'), null);
});
