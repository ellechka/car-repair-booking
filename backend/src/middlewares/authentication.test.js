import {test} from 'node:test';
import assert from 'node:assert/strict';
import {requireRole} from './authentication.js';

// Runs the middleware and returns what it passed to next()
const run = (middleware, user) => {
  let passed = 'not called';
  middleware({}, {locals: {user}}, (err) => {
    passed = err;
  });
  return passed;
};

test('requireRole: matching role passes', () => {
  assert.equal(run(requireRole('admin'), {role: 'admin'}), undefined);
});

test('requireRole: one of several roles passes', () => {
  assert.equal(
    run(requireRole('admin', 'employee'), {role: 'employee'}),
    undefined
  );
});

test('requireRole: wrong role → 403', () => {
  assert.equal(run(requireRole('admin'), {role: 'customer'}).status, 403);
});

test('requireRole: no user → 403', () => {
  assert.equal(run(requireRole('admin'), undefined).status, 403);
});
