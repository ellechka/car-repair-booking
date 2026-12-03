import promisePool from '../../utils/database.js';

// Retrieve all vehicles belonging to a specific user
const findVehiclesByUserId = async (userId) => {
  const [rows] = await promisePool.execute(
    'SELECT * FROM vehicles WHERE user_id = ?',
    [userId]
  );
  return rows;
};

// Find a specific vehicle that belongs to the given user
const findVehicleById = async (vehicleId, userId) => {
  const [rows] = await promisePool.execute(
    'SELECT * FROM vehicles WHERE id = ? AND user_id = ?',
    [vehicleId, userId]
  );
  return rows[0];
}

// Add a new vehicle and associate it with the specified user
const addVehicle = async (userId, vehicle) => {
  const { make, model, year, plate, vin } = vehicle;

  const [result] = await promisePool.execute(
    `INSERT INTO vehicles (user_id, make, model, year, plate, vin)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, make, model, year ?? null, plate, vin || null]
  );

  // Return the ID of the newly created vehicle
  return result.insertId;
}

// Update an existing vehicle belonging to the specified user
const updateVehicleById = async (vehicleId, userId, vehicle) => {
  const { make, model, year, plate, vin } = vehicle;
  const [result] = await promisePool.execute(
    `UPDATE vehicles
     SET make = ?, model = ?, year = ?, plate = ?, vin = ?
     WHERE id = ? AND user_id = ?`,
    [make, model, year ?? null, plate, vin || null, vehicleId, userId]
  );

  // Return true if at least one row was updated
  return result.affectedRows > 0;
};

// Delete a vehicle only if it belongs to the specified user
const deleteVehicleById = async (vehicleId, userId) => {
  const [result] = await promisePool.execute(
    'DELETE FROM vehicles WHERE id = ? AND user_id = ?',
    [vehicleId, userId]
  );
  // Return true if a vehicle was successfully deleted
  return result.affectedRows > 0;
};

export { findVehiclesByUserId, findVehicleById, addVehicle, updateVehicleById, deleteVehicleById };
