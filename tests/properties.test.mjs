import assert from 'node:assert/strict';
import test from 'node:test';
import { properties, propertyForId } from '../src/properties.mjs';

test('each sample detail route selects the original listing', () => {
  assert.ok(properties.length >= 3);
  for (const item of properties) {
    assert.equal(propertyForId(String(item.id)), item);
  }
  assert.equal(propertyForId('2').location, 'Manhattan, NY');
  assert.equal(propertyForId('3').price.usd, 2100000);
});

test('unknown and partially numeric routes never fall back to another property', () => {
  for (const id of ['unknown', '1abc', '1.0', '01', '0', '', undefined]) {
    assert.equal(propertyForId(id), undefined);
  }
});
