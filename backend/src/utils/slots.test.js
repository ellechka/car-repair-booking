import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freeStarts} from './slots.js';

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
