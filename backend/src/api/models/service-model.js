import promisePool from '../../utils/database.js';

// Columns that can be changed with updateService, column names never come from user input
const UPDATABLE_COLUMNS = ['name', 'description', 'price_cents', 'duration_minutes', 'is_active'];

// List all active services from the database Is_active = 1 means the service is active and available for booking
const listServices = async () => {
  const [rows] = await promisePool.execute(`SELECT id, name, description, price_cents, duration_minutes, image FROM services WHERE is_active = 1`);
  return rows;
};

// Find one service by ID, active or not, returns null if it does not exist
const findServiceById = async (id) => {
  const [rows] = await promisePool.execute(
    'SELECT id, name, description, price_cents, duration_minutes, is_active, image FROM services WHERE id = ?',
    [id]
  );
  return rows[0] ?? null;
};

// Add a new service, returns the ID of the new service
const addService = async (service) => {
  const [result] = await promisePool.execute(
    'INSERT INTO services (name, description, price_cents, duration_minutes, is_active) VALUES (?, ?, ?, ?, ?)',
    [
      service.name,
      service.description ?? null,
      service.price_cents,
      service.duration_minutes,
      service.is_active ?? true,
    ]
  );
  return result.insertId;
};

// Update the given fields of a service, returns false if the service does not exist
const updateService = async (id, fields) => {
  const columns = UPDATABLE_COLUMNS.filter((column) => fields[column] !== undefined);
  const setClause = columns.map((column) => `${column} = ?`).join(', ');
  const values = columns.map((column) => fields[column]);
  const [result] = await promisePool.execute(
    `UPDATE services SET ${setClause} WHERE id = ?`,
    [...values, id]
  );
  return result.affectedRows > 0;
};

// Delete a service, returns false if the service does not exist.
// Throws ER_ROW_IS_REFERENCED_2 if a booking uses the service.
const removeService = async (id) => {
  const [result] = await promisePool.execute('DELETE FROM services WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

// Update the image of a service
const updateServiceImage = async (id, filename) => {
  const [result] = await promisePool.execute(
    'UPDATE services SET image = ? WHERE id = ?',
    [filename, id]
  );
  return result.affectedRows > 0;
};

export { UPDATABLE_COLUMNS, listServices, findServiceById, addService, updateService, removeService, updateServiceImage };
