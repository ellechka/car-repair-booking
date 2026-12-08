import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freeStarts} from './slots.js';
import {earliestStart} from './slots.js';
import {overlaps} from './slots.js';

test('empty day, 1 hour service', () => {
  assert.deepEqual(
    freeStarts([], 1),
    [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]
  );
});

test('both bays busy at 13, 3 hour service', () => {
  const bookings = [
    //two cars booked at 13, each for 1 hour
    {start: 13, hours: 1},
    {start: 13, hours: 1},
  ];
  assert.deepEqual(freeStarts(bookings, 3), [8, 9, 10, 14, 15, 16, 17]); // 3 hour service can't start at 13 because both bays are busy
});

test('minStart 15', () => {
  const bookings = [
    {start: 13, hours: 1},
    {start: 13, hours: 1},
  ];
  assert.deepEqual(freeStarts(bookings, 3, 15), [15, 16, 17]);
});
test('13 hour service → []', () => {
  const bookings = [
    {start: 13, hours: 1},
    {start: 13, hours: 1},
  ];
  assert.deepEqual(freeStarts(bookings, 13), []);
});

test('one car at 13, 1 h', () => {
  const bookings = [{start: 13, hours: 1}];
  assert.deepEqual(
    freeStarts(bookings, 1),
    [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]
  );
});

test('empty day, 3h service', () => {
  assert.deepEqual(freeStarts([], 3), [8, 9, 10, 11, 12, 13, 14, 15, 16, 17]);
});

test('overlapping long bookings', () => {
  const bookings = [
    {start: 8, hours: 3}, // 8-11
    {start: 10, hours: 2}, // 10-12
    {start: 12, hours: 3}, // 12-15
    {start: 14, hours: 1}, // 14-15
    {start: 16, hours: 2}, // 16-18
    {start: 18, hours: 1}, // 18-19
  ];
  assert.deepEqual(
    freeStarts(bookings, 1),
    [8, 9, 11, 12, 13, 15, 16, 17, 18, 19]
  );
});

test('both bays busy at 13, 1 hour service', () => {
  const bookings = [
    //two cars booked at 13, each for 1 hour
    {start: 13, hours: 1},
    {start: 13, hours: 1},
  ];
  assert.deepEqual(
    freeStarts(bookings, 1),
    [8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19]
  );
});

test('earliestStart: today 10:30 → 13', () => {
  const now = new Date('2026-12-14T10:30:00+02:00');
  assert.equal(earliestStart('2026-12-14', now), 13);
});

test('earliestStart: today 18:00 → 20', () => {
  const now = new Date('2026-12-14T18:00:00+02:00');
  assert.equal(earliestStart('2026-12-14', now), 20);
});

test('earliestStart: today 15:30 → 18', () => {
  const now = new Date('2026-12-14T15:30:00+02:00');
  assert.equal(earliestStart('2026-12-14', now), 18);
});

test('earliestStart: today 15:00 → 17', () => {
  const now = new Date('2026-12-14T15:00:00+02:00');
  assert.equal(earliestStart('2026-12-14', now), 17);
});

test('earliestStart: past date → 24', () => {
  const now = new Date('2026-12-14T10:30:00+02:00');
  assert.equal(earliestStart('2026-12-13', now), 24);
});

test('earliestStart: future date → 8', () => {
  const now = new Date('2026-12-14T10:30:00+02:00');
  assert.equal(earliestStart('2026-12-15', now), 8);
});
test('overlaps: back-to-back jobs do not clash', () => {
  assert.equal(overlaps(8, 2, 10, 1), false); // 8–10 then 10–11
});

test('overlaps: partial overlap clashes', () => {
  assert.equal(overlaps(9, 2, 10, 2), true); // 9–11 and 10–12 share 10:00
});

test('overlaps: job inside a longer job clashes', () => {
  assert.equal(overlaps(8, 4, 9, 1), true); // 8–12 contains 9–10
});

test('overlaps: separate jobs do not clash', () => {
  assert.equal(overlaps(8, 1, 15, 2), false);
});
