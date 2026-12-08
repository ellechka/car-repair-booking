import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trimFields, isUnchanged} from './formHelpers.js';

test('trimFields: trims and keeps only listed fields', () => {
  const obj = {name: '  Ann ', email: 'a@b.fi ', extra: 'x'};
  assert.deepEqual(trimFields(obj, ['name', 'email']), {
    name: 'Ann',
    email: 'a@b.fi',
  });
});

test('trimFields: null and missing values → empty string', () => {
  assert.deepEqual(trimFields({name: null}, ['name', 'phone']), {
    name: '',
    phone: '',
  });
});

test('isUnchanged: whitespace differences are ignored', () => {
  assert.equal(isUnchanged({name: 'Ann'}, {name: ' Ann  '}, ['name']), true);
});

test('isUnchanged: changed field is detected', () => {
  assert.equal(isUnchanged({name: 'Ann'}, {name: 'Anna'}, ['name']), false);
});

test('isUnchanged: null and empty string are the same', () => {
  assert.equal(isUnchanged({phone: null}, {phone: ''}, ['phone']), true);
});
