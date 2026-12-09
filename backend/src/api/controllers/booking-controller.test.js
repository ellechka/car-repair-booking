import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveBookingVehicle} from './booking-controller.js';

test('resolveBookingVehicle keeps manually entered vehicle details', async () => {
  const resolved = await resolveBookingVehicle(
    {vehicle_description: 'Toyota Corolla (ABC-123)'},
    12,
    async () => assert.fail('Manual vehicle must not be looked up')
  );

  assert.deepEqual(resolved, {
    vehicle_id: null,
    vehicle_description: 'Toyota Corolla (ABC-123)',
  });
});

test('resolveBookingVehicle uses an owned saved vehicle and server-side details', async () => {
  let lookupArgs;
  const resolved = await resolveBookingVehicle(
    {vehicle_id: 7, vehicle_description: 'spoofed details'},
    12,
    async (...args) => {
      lookupArgs = args;
      return {
        id: 7,
        make: 'Toyota',
        model: 'Corolla',
        year: 2018,
        plate: 'ABC-123',
      };
    }
  );

  assert.deepEqual(lookupArgs, [7, 12]);
  assert.deepEqual(resolved, {
    vehicle_id: 7,
    vehicle_description: 'Toyota Corolla 2018 (ABC-123)',
  });
});

test('resolveBookingVehicle rejects saved vehicles for guests', async () => {
  await assert.rejects(
    resolveBookingVehicle({vehicle_id: 7}, undefined, async () => null),
    {status: 401, message: 'You must be logged in to use a saved vehicle'}
  );
});

test('resolveBookingVehicle rejects vehicles that do not belong to the user', async () => {
  await assert.rejects(
    resolveBookingVehicle({vehicle_id: 7}, 12, async () => null),
    {status: 404, message: 'Saved vehicle not found'}
  );
});
